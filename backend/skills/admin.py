from django.contrib import admin
from .models import Categorie, Competence, UtilisateurCompetence

admin.site.register(Categorie)
admin.site.register(Competence)
admin.site.register(UtilisateurCompetence)