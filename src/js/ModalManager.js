export default class ModalManager {
    constructor(cardManager, domRenderer) {
        this.cardManager = cardManager;
        this.domRenderer = domRenderer;
        this.currentCard = { id: null, column: null, text: '' };
        
        this.saveCard = this.saveCard.bind(this);
        this.closeCardModal = this.closeCardModal.bind(this);
        this.handleKeydown = this.handleKeydown.bind(this);
        this.handleModalClick = this.handleModalClick.bind(this);
    }

    setupModalListeners() {
        document.getElementById('saveCardBtn').addEventListener('click', this.saveCard);
        
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', this.closeCardModal);
        });
        
        document.getElementById('cardText').addEventListener('input', (e) => {
            document.getElementById('charCount').textContent = e.target.value.length;
        });

        document.getElementById('cardModal').addEventListener('click', this.handleModalClick);
        document.addEventListener('keydown', this.handleKeydown);
    }

    handleModalClick(e) {
        if (e.target === e.currentTarget) {
            this.closeCardModal();
        }
    }

    handleKeydown(e) {
        if (e.key === 'Escape') {
            this.closeCardModal();
        }
    }

    openCardModal(cardId = null, column = null) {
        this.currentCard = { id: cardId, column: column, text: '' };
        
        if (cardId && column) {
            const card = this.cardManager.getCard(cardId, column);
            if (card) {
                this.currentCard.text = card.text;
            }
        }
        
        const modal = document.getElementById('cardModal');
        const textarea = document.getElementById('cardText');
        const charCount = document.getElementById('charCount');
        const title = modal.querySelector('h3');
        
        title.textContent = cardId ? 'Edit Card' : 'New Card';
        textarea.value = this.currentCard.text;
        charCount.textContent = this.currentCard.text.length;
        
        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(textarea.value.length, textarea.value.length);
        });
        
        modal.classList.add('active');
    }

    closeCardModal() {
        const modal = document.getElementById('cardModal');
        const textarea = document.getElementById('cardText');
        const charCount = document.getElementById('charCount');
        
        modal.classList.remove('active');
        setTimeout(() => {
            textarea.value = '';
            charCount.textContent = '0';
            this.currentCard = { id: null, column: null, text: '' };
        }, 300);
    }

    saveCard() {
        const textarea = document.getElementById('cardText');
        const text = textarea.value.trim();
        
        if (!text) {
            alert('Please enter card text');
            textarea.focus();
            return;
        }
        
        if (this.currentCard.id) {
            const success = this.cardManager.updateCard(this.currentCard.id, this.currentCard.column, text);
            if (!success) {
                alert('Error updating card. Please try again.');
                return;
            }
        } else {
            if (!this.currentCard.column) {
                alert('Error: No column specified for new card.');
                return;
            }
            this.cardManager.createCard(text, this.currentCard.column);
        }
        
        this.domRenderer.renderBoard();
        this.closeCardModal();
    }

    cleanup() {
        document.getElementById('saveCardBtn').removeEventListener('click', this.saveCard);
        document.removeEventListener('keydown', this.handleKeydown);
        document.getElementById('cardModal').removeEventListener('click', this.handleModalClick);
    }
}