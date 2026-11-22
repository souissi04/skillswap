from django.urls import path
from .views import MessageListCreateView, ConversationsView

urlpatterns = [
    path('messages/', MessageListCreateView.as_view()),
    path('conversations/', ConversationsView.as_view()),
]