export default class DomRenderer {
    constructor(cardManager) {
        this.cardManager = cardManager;
    }

    renderBoard() {
        Object.keys(this.cardManager.columns).forEach(columnId => {
            this.renderColumn(columnId);
            this.updateTaskCount(columnId);
        });
    }

    renderColumn(columnId) {
        const container = document.querySelector(`[data-column="${columnId}"]`);
        if (!container) return;

        const existingIndicator = container.querySelector('.drop-indicator');
        
        container.replaceChildren();
        
        const dropIndicator = existingIndicator || document.createElement('div');
        dropIndicator.className = 'drop-indicator';
        dropIndicator.style.pointerEvents = 'none';
        
        container.append(dropIndicator);

        const cardElements = this.cardManager.columns[columnId].map((card, index) => 
            this.createCardElement(card, columnId, index)
        );
        
        container.append(...cardElements);
    }

    createCardElement(card, columnId, index) {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.dataset.cardId = card.id;
        cardElement.dataset.column = columnId;
        cardElement.dataset.index = index;
        cardElement.draggable = true;
        cardElement.setAttribute('role', 'button');
        cardElement.setAttribute('aria-label', `Task: ${card.text.substring(0, 50)}...`);

        const contentDiv = document.createElement('div');
        contentDiv.className = 'card-content';
        contentDiv.textContent = card.text;
        
        const deleteButton = document.createElement('div');
        deleteButton.className = 'delete-card';
        deleteButton.title = 'Delete card';
        deleteButton.setAttribute('aria-label', 'Delete card');
        deleteButton.setAttribute('role', 'button');
        deleteButton.setAttribute('tabindex', '0');
        
        const deleteIcon = document.createElement('span');
        deleteIcon.className = 'material-icons';
        deleteIcon.textContent = 'delete';
        deleteIcon.setAttribute('aria-hidden', 'true');
        
        deleteButton.append(deleteIcon);
        cardElement.append(contentDiv, deleteButton);

        if (card.isNew) {
            cardElement.classList.add('new-card');
            setTimeout(() => {
                cardElement.classList.remove('new-card');
                delete card.isNew;
            }, 400);
        }

        return cardElement;
    }

    updateTaskCount(columnId) {
        const count = this.cardManager.getColumnCount(columnId);
        const countElement = document.querySelector(`[data-column-id="${columnId}"] .task-count`);
        if (countElement) {
            countElement.textContent = count;
            countElement.setAttribute('aria-label', `${count} tasks`);
        }
    }

    animateCardRemoval(cardId, callback) {
        const cardElement = document.querySelector(`[data-card-id="${cardId}"]`);
        if (cardElement) {
            cardElement.style.transition = 'all 0.3s ease';
            cardElement.style.opacity = '0';
            cardElement.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                cardElement.remove(); 
                callback();
            }, 300);
        } else {
            callback();
        }
    }
}