from django.db.models import Q
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Message
from .serializers import MessageSerializer


class MessageListCreateView(generics.ListCreateAPIView):
    serializer_class = MessageSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Message.objects.filter(
            Q(expediteur=user) | Q(destinataire=user)
        ).select_related('expediteur', 'destinataire')

        avec = self.request.query_params.get('avec')
        if avec:
            qs = qs.filter(
                Q(expediteur_id=avec) | Q(destinataire_id=avec)
            )
        return qs

    def perform_create(self, serializer):
        serializer.save(expediteur=self.request.user)


class ConversationsView(APIView):
    def get(self, request):
        messages = Message.objects.filter(
            Q(expediteur=request.user) | Q(destinataire=request.user)
        ).select_related('expediteur', 'destinataire').order_by(
            '-date_envoi'
        )

        conversations = {}
        for m in messages:
            if m.expediteur_id == request.user.id:
                autre = m.destinataire
            else:
                autre = m.expediteur
            if autre.id not in conversations:
                conversations[autre.id] = {
                    'utilisateur_id': autre.id,
                    'username': autre.username,
                    'dernier_message': m.contenu,
                    'date': m.date_envoi,
                }
        return Response(list(conversations.values()))