from rest_framework import generics
from .models import Categorie, Competence, UtilisateurCompetence
from .serializers import (
    CategorieSerializer,
    CompetenceSerializer,
    UtilisateurCompetenceSerializer,
)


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