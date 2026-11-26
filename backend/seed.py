from skills.models import Categorie, Competence

data = {
    'Programmation': ['Python', 'JavaScript', 'Java', 'HTML/CSS'],
    'Design': ['Photoshop', 'Illustrator', 'Figma'],
    'Langues': ['Anglais', 'Francais', 'Espagnol', 'Allemand'],
    'Musique': ['Guitare', 'Piano', 'Chant'],
    'Sport': ['Football', 'Natation', 'Yoga'],
    'Cuisine': ['Patisserie', 'Cuisine tunisienne'],
    'Bureautique': ['Excel', 'Word', 'PowerPoint'],
}

for cat, noms in data.items():
    c, _ = Categorie.objects.get_or_create(nom=cat)
    for n in noms:
        Competence.objects.get_or_create(nom=n, categorie=c)

print("Total competences :", Competence.objects.count())