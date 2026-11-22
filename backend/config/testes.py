from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from skills.models import Categorie, Competence, UtilisateurCompetence

User = get_user_model()


class SkillSwapAPITest(APITestCase):
    def setUp(self):
        self.sara = User.objects.create_user(
            username='sara', password='test1234'
        )
        self.ali = User.objects.create_user(
            username='ali', password='test1234'
        )
        cat = Categorie.objects.create(nom='Test')
        self.python = Competence.objects.create(nom='Python', categorie=cat)
        self.photoshop = Competence.objects.create(
            nom='Photoshop', categorie=cat
        )
        # Sara enseigne Python, veut apprendre Photoshop
        UtilisateurCompetence.objects.create(
            utilisateur=self.sara, competence=self.python,
            type='enseigner', niveau='intermediaire'
        )
        UtilisateurCompetence.objects.create(
            utilisateur=self.sara, competence=self.photoshop,
            type='apprendre', niveau='debutant'
        )
        # Ali enseigne Photoshop, veut apprendre Python
        UtilisateurCompetence.objects.create(
            utilisateur=self.ali, competence=self.photoshop,
            type='enseigner', niveau='avance'
        )
        UtilisateurCompetence.objects.create(
            utilisateur=self.ali, competence=self.python,
            type='apprendre', niveau='debutant'
        )

    def test_inscription_connexion_profil(self):
        r = self.client.post('/api/register/', {
            'username': 'nouveau', 'email': 'n@test.com',
            'password': 'test1234', 'bio': 'Bonjour',
        }, format='json')
        self.assertEqual(r.status_code, 201)
        self.assertNotIn('password', r.data)

        r = self.client.post('/api/login/', {
            'username': 'nouveau', 'password': 'test1234',
        }, format='json')
        self.assertEqual(r.status_code, 200)
        self.assertIn('access', r.data)

        self.client.credentials(
            HTTP_AUTHORIZATION='Bearer ' + r.data['access']
        )
        r = self.client.get('/api/profile/')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data['username'], 'nouveau')

    def test_sans_token(self):
        r = self.client.get('/api/profile/')
        self.assertEqual(r.status_code, 401)

    def test_recherche_compatible(self):
        self.client.force_authenticate(user=self.sara)
        r = self.client.get('/api/search/?q=photoshop')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.data), 1)
        self.assertEqual(r.data[0]['username'], 'ali')
        self.assertTrue(r.data[0]['compatible'])

    def test_recherche_sans_mot_cle(self):
        self.client.force_authenticate(user=self.sara)
        r = self.client.get('/api/search/')
        self.assertEqual(r.status_code, 400)

    def test_matching(self):
        self.client.force_authenticate(user=self.sara)
        r = self.client.get('/api/matches/')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.data), 1)
        self.assertEqual(r.data[0]['username'], 'ali')
        self.assertEqual(r.data[0]['ils_enseignent'], ['Photoshop'])

    def test_messagerie(self):
        self.client.force_authenticate(user=self.sara)
        r = self.client.post('/api/messages/', {
            'destinataire': self.ali.id, 'contenu': 'Salut Ali',
        }, format='json')
        self.assertEqual(r.status_code, 201)

        # Message a soi-meme refuse
        r = self.client.post('/api/messages/', {
            'destinataire': self.sara.id, 'contenu': 'Test',
        }, format='json')
        self.assertEqual(r.status_code, 400)

        # Ali voit la conversation
        self.client.force_authenticate(user=self.ali)
        r = self.client.get('/api/messages/?avec=%d' % self.sara.id)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.data), 1)

        r = self.client.get('/api/conversations/')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data[0]['username'], 'sara')

    def test_cycle_echange_et_evaluations(self):
        # Sara demande un echange a Ali
        self.client.force_authenticate(user=self.sara)
        r = self.client.post(
            '/api/exchanges/', {'receveur': self.ali.id}, format='json'
        )
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data['statut'], 'en_attente')
        eid = r.data['id']

        # Sara ne peut pas accepter son propre echange
        r = self.client.post('/api/exchanges/%d/accepter/' % eid)
        self.assertEqual(r.status_code, 403)

        # Ali accepte
        self.client.force_authenticate(user=self.ali)
        r = self.client.post('/api/exchanges/%d/accepter/' % eid)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data['statut'], 'accepte')

        # Evaluation avant la fin : refusee
        self.client.force_authenticate(user=self.sara)
        r = self.client.post('/api/evaluations/', {
            'echange': eid, 'note': 5, 'commentaire': 'Super',
        }, format='json')
        self.assertEqual(r.status_code, 400)

        # Sara termine l'echange
        r = self.client.post('/api/exchanges/%d/terminer/' % eid)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data['statut'], 'termine')

        # Sara evalue Ali
        r = self.client.post('/api/evaluations/', {
            'echange': eid, 'note': 5, 'commentaire': 'Tres bon prof',
        }, format='json')
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data['evalue_username'], 'ali')

        # Doublon refuse
        r = self.client.post('/api/evaluations/', {
            'echange': eid, 'note': 5, 'commentaire': 'Encore',
        }, format='json')
        self.assertEqual(r.status_code, 400)

        # Note invalide refusee (Ali)
        self.client.force_authenticate(user=self.ali)
        r = self.client.post('/api/evaluations/', {
            'echange': eid, 'note': 6, 'commentaire': 'Test',
        }, format='json')
        self.assertEqual(r.status_code, 400)

        # Ali voit l'evaluation recue
        r = self.client.get('/api/evaluations/')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.data), 1)
        self.assertEqual(r.data[0]['note'], 5)

        # Historique filtre
        r = self.client.get('/api/exchanges/?statut=termine')
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.data), 1)

    def test_echange_avec_soi_meme(self):
        self.client.force_authenticate(user=self.sara)
        r = self.client.post(
            '/api/exchanges/', {'receveur': self.sara.id}, format='json'
        )
        self.assertEqual(r.status_code, 400)