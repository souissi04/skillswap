from django.urls import path
from .views import (
    EchangeListCreateView,
    EchangeDetailView,
    AccepterView,
    RefuserView,
    TerminerView,
    EvaluationListCreateView,
)

urlpatterns = [
    path('exchanges/', EchangeListCreateView.as_view()),
    path('exchanges/<int:pk>/', EchangeDetailView.as_view()),
    path('exchanges/<int:pk>/accepter/', AccepterView.as_view()),
    path('exchanges/<int:pk>/refuser/', RefuserView.as_view()),
    path('exchanges/<int:pk>/terminer/', TerminerView.as_view()),
    path('evaluations/', EvaluationListCreateView.as_view()),
]