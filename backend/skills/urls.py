from django.urls import path
from .views import (
    CategorieListView,
    CompetenceListCreateView,
    MesCompetencesListCreateView,
    MesCompetencesDetailView,
    SearchView,
    MatchesView,
)

urlpatterns = [
    path('categories/', CategorieListView.as_view()),
    path('skills/', CompetenceListCreateView.as_view()),
    path('my-skills/', MesCompetencesListCreateView.as_view()),
    path('my-skills/<int:pk>/', MesCompetencesDetailView.as_view()),
    path('search/', SearchView.as_view()),
    path('matches/', MatchesView.as_view()),
]