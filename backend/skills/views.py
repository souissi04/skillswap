from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import generics
from .models import Categorie, Competence, UtilisateurCompetence
from .serializers import (
    CategorieSerializer,
    CompetenceSerializer,
    UtilisateurCompetenceSerializer,
)
User = get_user_model()


class CategorieListView(generics.ListAPIView):
    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer


class CompetenceListCreateView(generics.ListCreateAPIView):
    serializer_class = CompetenceSerializer

    def get_queryset(self):
        qs = Competence.objects.select_related('categorie')
        categorie = self.request.query_params.get('categorie')
        if categorie:
            qs = qs.filter(categorie_id=categorie)
        return qs


class MesCompetencesListCreateView(generics.ListCreateAPIView):
    serializer_class = UtilisateurCompetenceSerializer

    def get_queryset(self):
        return UtilisateurCompetence.objects.filter(
            utilisateur=self.request.user
        ).select_related('competence__categorie')


class MesCompetencesDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UtilisateurCompetenceSerializer

    def get_queryset(self):
        return UtilisateurCompetence.objects.filter(
            utilisateur=self.request.user
        ).select_related('competence__categorie')
class SearchView(APIView):
    def get(self, request):
        q = request.query_params.get('q', '').strip()
        if not q:
            return Response(
                {'detail': 'Le parametre q est obligatoire.'},
                status=400
            )

        mes_ids = set(
            UtilisateurCompetence.objects.filter(
                utilisateur=request.user, type='enseigner'
            ).values_list('competence_id', flat=True)
        )

        lignes = (
            UtilisateurCompetence.objects
            .filter(type='enseigner')
            .filter(
                Q(competence__nom__icontains=q)
                | Q(competence__categorie__nom__icontains=q)
            )
            .exclude(utilisateur=request.user)
            .select_related('utilisateur', 'competence__categorie')
        )

        resultats = {}
        for ligne in lignes:
            u = ligne.utilisateur
            if u.id not in resultats:
                resultats[u.id] = {
                    'id': u.id,
                    'username': u.username,
                    'bio': u.bio,
                    'competences_enseignees': [],
                    'compatible': False,
                }
            resultats[u.id]['competences_enseignees'].append({
                'competence': ligne.competence.nom,
                'niveau': ligne.niveau,
            })

        if resultats and mes_ids:
            compatibles = set(
                UtilisateurCompetence.objects.filter(
                    utilisateur_id__in=resultats.keys(),
                    type='apprendre',
                    competence_id__in=mes_ids,
                ).values_list('utilisateur_id', flat=True)
            )
            for uid in compatibles:
                resultats[uid]['compatible'] = True

        data = sorted(
            resultats.values(), key=lambda r: not r['compatible']
        )
        return Response(data)


class MatchesView(APIView):
    def get(self, request):
        mes_lignes = UtilisateurCompetence.objects.filter(
            utilisateur=request.user
        )
        j_enseigne = set(
            mes_lignes.filter(type='enseigner')
            .values_list('competence_id', flat=True)
        )
        j_apprends = set(
            mes_lignes.filter(type='apprendre')
            .values_list('competence_id', flat=True)
        )
        if not j_enseigne or not j_apprends:
            return Response([])

        profs = set(
            UtilisateurCompetence.objects.filter(
                type='enseigner', competence_id__in=j_apprends
            ).exclude(utilisateur=request.user)
            .values_list('utilisateur_id', flat=True)
        )
        eleves = set(
            UtilisateurCompetence.objects.filter(
                type='apprendre', competence_id__in=j_enseigne
            ).exclude(utilisateur=request.user)
            .values_list('utilisateur_id', flat=True)
        )

        data = []
        for u in User.objects.filter(id__in=profs & eleves):
            ils_enseignent = UtilisateurCompetence.objects.filter(
                utilisateur=u, type='enseigner',
                competence_id__in=j_apprends
            ).select_related('competence')
            ils_apprennent = UtilisateurCompetence.objects.filter(
                utilisateur=u, type='apprendre',
                competence_id__in=j_enseigne
            ).select_related('competence')
            data.append({
                'id': u.id,
                'username': u.username,
                'bio': u.bio,
                'ils_enseignent': [
                    l.competence.nom for l in ils_enseignent
                ],
                'ils_veulent_apprendre': [
                    l.competence.nom for l in ils_apprennent
                ],
            })
        return Response(data)