from rest_framework import serializers
from .models import Message


class MessageSerializer(serializers.ModelSerializer):
    expediteur_username = serializers.CharField(
        source='expediteur.username', read_only=True
    )
    destinataire_username = serializers.CharField(
        source='destinataire.username', read_only=True
    )

    class Meta:
        model = Message
        fields = [
            'id', 'expediteur', 'expediteur_username',
            'destinataire', 'destinataire_username',
            'contenu', 'date_envoi',
        ]
        read_only_fields = ['id', 'expediteur', 'date_envoi']

    def validate_destinataire(self, value):
        if value == self.context['request'].user:
            raise serializers.ValidationError(
                "Vous ne pouvez pas vous envoyer un message."
            )
        return value