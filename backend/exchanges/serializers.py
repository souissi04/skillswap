from rest_framework import serializers
from .models import Echange, Evaluation


class EchangeSerializer(serializers.ModelSerializer):
    demandeur_username = serializers.CharField(
        source='demandeur.username', read_only=True
    )
    receveur_username = serializers.CharField(
        source='receveur.username', read_only=True
    )

    class Meta:
        model = Echange
        fields = [
            'id', 'demandeur', 'demandeur_username',
            'receveur', 'receveur_username', 'date', 'statut',
        ]
        read_only_fields = ['id', 'demandeur', 'date', 'statut']

    def validate_receveur(self, value):
        if value == self.context['request'].user:
            raise serializers.ValidationError(
                "Vous ne pouvez pas faire un echange avec vous-meme."
            )
        return value


class EvaluationSerializer(serializers.ModelSerializer):
    evaluateur_username = serializers.CharField(
        source='evaluateur.username', read_only=True
    )
    evalue_username = serializers.CharField(
        source='evalue.username', read_only=True
    )

    class Meta:
        model = Evaluation
        fields = [
            'id', 'echange', 'evaluateur', 'evaluateur_username',
            'evalue', 'evalue_username', 'note', 'commentaire',
        ]
        read_only_fields = ['id', 'evaluateur', 'evalue']

    def validate_echange(self, echange):
        user = self.context['request'].user
        if user not in (echange.demandeur, echange.receveur):
            raise serializers.ValidationError(
                "Vous ne participez pas a cet echange."
            )
        if echange.statut != 'termine':
            raise serializers.ValidationError(
                "L'echange doit etre termine avant d'etre evalue."
            )
        if Evaluation.objects.filter(
            echange=echange, evaluateur=user
        ).exists():
            raise serializers.ValidationError(
                "Vous avez deja evalue cet echange."
            )
        return echange
class EchangeSerializer(serializers.ModelSerializer):
    demandeur_username = serializers.CharField(
        source='demandeur.username', read_only=True
    )
    receveur_username = serializers.CharField(
        source='receveur.username', read_only=True
    )
    deja_evalue = serializers.SerializerMethodField()

    class Meta:
        model = Echange
        fields = [
            'id', 'demandeur', 'demandeur_username',
            'receveur', 'receveur_username', 'date', 'statut',
            'deja_evalue',
        ]
        read_only_fields = ['id', 'demandeur', 'date', 'statut']

    def get_deja_evalue(self, obj):
        request = self.context.get('request')
        if request is None:
            return False
        return Evaluation.objects.filter(
            echange=obj, evaluateur=request.user
        ).exists()

    def validate_receveur(self, value):
        if value == self.context['request'].user:
            raise serializers.ValidationError(
                "Vous ne pouvez pas faire un echange avec vous-meme."
            )
        return value