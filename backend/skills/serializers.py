from rest_framework import serializers
from .models import Categorie, Competence, UtilisateurCompetence


class CategorieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categorie
        fields = ['id', 'nom']


class CompetenceSerializer(serializers.ModelSerializer):
    categorie_nom = serializers.CharField(
        source='categorie.nom', read_only=True
    )

    class Meta:
        model = Competence
        fields = ['id', 'nom', 'categorie', 'categorie_nom']


class UtilisateurCompetenceSerializer(serializers.ModelSerializer):
    utilisateur = serializers.HiddenField(
        default=serializers.CurrentUserDefault()
    )
    competence_nom = serializers.CharField(
        source='competence.nom', read_only=True
    )
    categorie_nom = serializers.CharField(
        source='competence.categorie.nom', read_only=True
    )

    class Meta:
        model = UtilisateurCompetence
        fields = [
            'id', 'utilisateur', 'competence', 'competence_nom',
            'categorie_nom', 'type', 'niveau'
        ]