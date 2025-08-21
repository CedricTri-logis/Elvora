// Configuration du chatbot avec réponses prédéfinies
// Pour une version avec IA, utilisez un service backend sécurisé

// État du chatbot
let isOpen = false;

// Fonction pour basculer l'affichage du chatbot
function toggleChatbot() {
    const widget = document.getElementById('chatbot-widget');
    isOpen = !isOpen;
    
    if (isOpen) {
        widget.classList.add('active');
        // Message de bienvenue lors de la première ouverture
        if (widget.querySelector('.chat-message') === null) {
            addMessage('bot', 'Bonjour! Je suis l\'assistant virtuel d\'Elvora. Comment puis-je vous aider aujourd\'hui?');
        }
    } else {
        widget.classList.remove('active');
    }
}

// Fonction pour ajouter un message dans le chat
function addMessage(sender, text) {
    const messagesContainer = document.getElementById('chatbot-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.textContent = text;
    
    messageDiv.appendChild(bubble);
    messagesContainer.appendChild(messageDiv);
    
    // Faire défiler vers le bas
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Fonction pour afficher l'indicateur de frappe
function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatbot-messages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message bot';
    typingDiv.id = 'typing-indicator';
    
    const indicatorDiv = document.createElement('div');
    indicatorDiv.className = 'typing-indicator message-bubble';
    indicatorDiv.innerHTML = `
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
    `;
    
    typingDiv.appendChild(indicatorDiv);
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Fonction pour masquer l'indicateur de frappe
function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

// Fonction pour obtenir une réponse basée sur des mots-clés
function getResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Réponses basées sur des mots-clés
    if (lowerMessage.includes('bonjour') || lowerMessage.includes('salut') || lowerMessage.includes('allo')) {
        return 'Bonjour! Bienvenue chez Elvora. Comment puis-je vous aider aujourd\'hui? Je peux vous renseigner sur nos appartements disponibles, nos services ou nos propriétés en Abitibi.';
    }
    
    if (lowerMessage.includes('prix') || lowerMessage.includes('coût') || lowerMessage.includes('loyer')) {
        return 'Nos prix varient selon le type d\'appartement et l\'emplacement. Pour obtenir des informations détaillées sur les prix, veuillez nous contacter au 1-888-ELVORA-1 ou remplir le formulaire de contact sur notre site.';
    }
    
    if (lowerMessage.includes('disponible') || lowerMessage.includes('libre')) {
        return 'Nous avons plusieurs appartements disponibles dans nos 1000+ unités à travers l\'Abitibi. Consultez la section "Propriétés" de notre site ou contactez-nous pour connaître les disponibilités actuelles.';
    }
    
    if (lowerMessage.includes('val-d\'or') || lowerMessage.includes('val d\'or')) {
        return 'À Val-d\'Or, nous avons plusieurs propriétés incluant la Résidence Belvédère, les Appartements Lamaque, la Tour Sullivan, la Place Sigma et le Complexe Fortin. Consultez notre carte interactive pour voir leurs emplacements.';
    }
    
    if (lowerMessage.includes('visite') || lowerMessage.includes('visiter')) {
        return 'Nous serions ravis d\'organiser une visite! Contactez-nous au 1-888-ELVORA-1 ou remplissez le formulaire de contact pour planifier une visite de nos propriétés.';
    }
    
    if (lowerMessage.includes('service')) {
        return 'Elvora offre: gestion immobilière complète, location d\'appartements, services d\'investissement, rénovation et développement, consultation immobilière, et services aux entreprises. Visitez la section "Services" pour plus de détails.';
    }
    
    if (lowerMessage.includes('contact') || lowerMessage.includes('téléphone') || lowerMessage.includes('appeler')) {
        return 'Vous pouvez nous joindre au 1-888-ELVORA-1, par courriel à info@elvora.ca, ou visitez notre bureau principal à Val-d\'Or. Nos heures sont du lundi au vendredi, 8h30-17h00.';
    }
    
    if (lowerMessage.includes('investir') || lowerMessage.includes('investissement')) {
        return 'Elvora offre des services complets d\'investissement immobilier incluant l\'analyse de rentabilité, la recherche de propriétés, le financement et la gestion de portefeuille. Contactez-nous pour discuter de vos projets d\'investissement.';
    }
    
    if (lowerMessage.includes('merci')) {
        return 'Je vous en prie! N\'hésitez pas si vous avez d\'autres questions. Nous sommes là pour vous aider!';
    }
    
    // Réponse par défaut
    return 'Je comprends votre question. Pour obtenir des informations plus détaillées, je vous invite à nous contacter directement au 1-888-ELVORA-1 ou à consulter les différentes sections de notre site web. Notre équipe sera ravie de vous aider!';
}

// Fonction pour envoyer un message
async function sendMessage() {
    const input = document.getElementById('chatbot-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Ajouter le message de l'utilisateur
    addMessage('user', message);
    input.value = '';
    
    // Afficher l'indicateur de frappe
    showTypingIndicator();
    
    // Simuler un délai de réponse
    setTimeout(() => {
        // Obtenir la réponse basée sur les mots-clés
        const response = getResponse(message);
        
        // Masquer l'indicateur de frappe et ajouter la réponse
        hideTypingIndicator();
        addMessage('bot', response);
    }, 1000 + Math.random() * 1000); // Délai aléatoire entre 1 et 2 secondes
}

// Initialiser le chatbot au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    // Ajouter l'événement Enter sur le champ de saisie
    const input = document.getElementById('chatbot-input');
    if (input) {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
});