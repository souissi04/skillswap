from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Echange, Evaluation
from .serializers import EchangeSerializer, EvaluationSerializer


def mes_echanges(user):
    return Echange.objects.filter(
        Q(demandeur=user) | Q(receveur=user)
    ).select_related('demandeur', 'receveur')


class EchangeListCreateView(generics.ListCreateAPIView):
    serializer_class = EchangeSerializer

    def get_queryset(self):
        qs = mes_echanges(self.request.user).order_by('-date', '-id')
        statut = self.request.query_params.get('statut')
        if statut:
            qs = qs.filter(statut=statut)
        return qs

    def perform_create(self, serializer):
        serializer.save(demandeur=self.request.user)


class EchangeDetailView(generics.RetrieveAPIView):
    serializer_class = EchangeSerializer

    def get_queryset(self):
        return mes_echanges(self.request.user)


class EchangeActionView(APIView):
    statut_requis = None
    nouveau_statut = None
    seulement_receveur = False

    def post(self, request, pk):
        echange = get_object_or_404(mes_echanges(request.user), pk=pk)

        if self.seulement_receveur and echange.receveur_id != request.user.id:
            return Response(
                {'detail': "Seul le receveur peut faire cette action."},
                status=403
            )
        if echange.statut != self.statut_requis:
            return Response(
                {'detail': f"Action impossible : l'echange est '{echange.statut}'."},
                status=400
            )

        echange.statut = self.nouveau_statut
        echange.save()
        return Response(
            EchangeSerializer(echange, context={'request': request}).data
        )


class AccepterView(EchangeActionView):
    statut_requis = 'en_attente'
    nouveau_statut = 'accepte'
    seulement_receveur = True


class RefuserView(EchangeActionView):
    statut_requis = 'en_attente'
    nouveau_statut = 'refuse'
    seulement_receveur = True


class TerminerView(EchangeActionView):
    statut_requis = 'accepte'
    nouveau_statut = 'termine'


class EvaluationListCreateView(generics.ListCreateAPIView):
    serializer_class = EvaluationSerializer

    def get_queryset(self):
        return Evaluation.objects.filter(
            evalue=self.request.user
        ).select_related('evaluateur', 'evalue')

    def perform_create(self, serializer):
        echange = serializer.validated_data['echange']
        user = self.request.user
        if echange.demandeur_id == user.id:
            evalue = echange.receveur
        else:
            evalue = echange.demandeur
        serializer.save(evaluateur=user, evalue=evalue)