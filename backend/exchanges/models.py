from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models


class Echange(models.Model):
    STATUT_CHOICES = [
        ('en_attente', 'En attente'),
        ('accepte', 'Accepte'),
        ('refuse', 'Refuse'),
        ('termine', 'Termine'),
    ]

    demandeur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='echanges_demandes'
    )
    receveur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='echanges_recus'
    )
    date = models.DateField(auto_now_add=True)
    statut = models.CharField(
        max_length=20,
        choices=STATUT_CHOICES,
        default='en_attente'
    )

    def __str__(self):
        return f"{self.demandeur} -> {self.receveur} ({self.statut})"


class Evaluation(models.Model):
    echange = models.ForeignKey(
        Echange,
        on_delete=models.CASCADE,
        related_name='evaluations'
    )
    evaluateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='evaluations_donnees'
    )
    evalue = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='evaluations_recues'
    )
    note = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    commentaire = models.TextField(blank=True)

    class Meta:
        unique_together = ('echange', 'evaluateur')

    def __str__(self):
        return f"{self.evaluateur} -> {self.evalue} : {self.note}/5"