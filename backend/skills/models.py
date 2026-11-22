from django.conf import settings
from django.db import models


class Categorie(models.Model):
    nom = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.nom


class Competence(models.Model):
    nom = models.CharField(max_length=100)
    categorie = models.ForeignKey(
        Categorie,
        on_delete=models.CASCADE,
        related_name='competences'
    )

    def __str__(self):
        return self.nom


class UtilisateurCompetence(models.Model):
    TYPE_CHOICES = [
        ('enseigner', 'A enseigner'),
        ('apprendre', 'A apprendre'),
    ]
    NIVEAU_CHOICES = [
        ('debutant', 'Debutant'),
        ('intermediaire', 'Intermediaire'),
        ('avance', 'Avance'),
    ]

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='competences'
    )
    competence = models.ForeignKey(
        Competence,
        on_delete=models.CASCADE,
        related_name='utilisateurs'
    )
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    niveau = models.CharField(max_length=20, choices=NIVEAU_CHOICES)

    class Meta:
        unique_together = ('utilisateur', 'competence', 'type')

    def __str__(self):
        return f"{self.utilisateur} - {self.competence} ({self.type})"