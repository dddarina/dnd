export default class DragDropManager {
    constructor(cardManager, domRenderer) {
        this.cardManager = cardManager;
        this.domRenderer = domRenderer;
        this.draggedCard = null;
        this.dragOffset = { x: 0, y: 0 };
        
        this.handleDragStart = this.handleDragStart.bind(this);
        this.handleDragEnd = this.handleDragEnd.bind(this);
        this.handleDragOver = this.handleDragOver.bind(this);
        this.handleDragLeave = this.handleDragLeave.bind(this);
        this.handleDrop = this.handleDrop.bind(this);
        
        this.containers = [];
    }

    setupDragAndDrop() {
        document.addEventListener('dragstart', this.handleDragStart);
        document.addEventListener('dragend', this.handleDragEnd);
        
        this.containers = [...document.querySelectorAll('.cards-container')];
        this.containers.forEach(container => {
            container.addEventListener('dragover', this.handleDragOver);
            container.addEventListener('dragleave', this.handleDragLeave);
            container.addEventListener('drop', this.handleDrop);
        });
    }

    cleanup() {
        document.removeEventListener('dragstart', this.handleDragStart);
        document.removeEventListener('dragend', this.handleDragEnd);
        
        this.containers.forEach(container => {
            container.removeEventListener('dragover', this.handleDragOver);
            container.removeEventListener('dragleave', this.handleDragLeave);
            container.removeEventListener('drop', this.handleDrop);
        });
        this.containers = [];
    }

    handleDragStart(e) {
        if (!e.target.classList.contains('card')) return;
        
        this.draggedCard = e.target;
        this.draggedCard.classList.add('dragging');
        
        const rect = this.draggedCard.getBoundingClientRect();
        this.dragOffset = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };

        e.dataTransfer.setData('text/plain', this.draggedCard.dataset.cardId);
        e.dataTransfer.effectAllowed = 'move';
        this.draggedCard.style.opacity = '0.5';
    }

    handleDragEnd() {
        if (this.draggedCard) {
            this.draggedCard.classList.remove('dragging');
            this.draggedCard.style.opacity = '1';
            this.draggedCard = null;
            
            this.hideAllDropIndicators();
        }
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        const container = e.currentTarget;
        container.classList.add('drag-over');
        
        this.updateDropIndicatorPosition(container, e.clientY);
    }

    handleDragLeave(e) {
        const container = e.currentTarget;
        if (!container.contains(e.relatedTarget)) {
            container.classList.remove('drag-over');
            this.hideDropIndicator(container);
        }
    }

    handleDrop(e) {
        e.preventDefault();
        const container = e.currentTarget;
        container.classList.remove('drag-over');
        this.hideDropIndicator(container);
        
        const cardId = e.dataTransfer.getData('text/plain');
        const sourceColumn = this.draggedCard?.dataset.column;
        const targetColumn = container.dataset.column;
        
        if (cardId && sourceColumn) {
            this.processCardMove(cardId, sourceColumn, targetColumn, container);
        }
    }

    updateDropIndicatorPosition(container, y) {
        const dropIndicator = container.querySelector('.drop-indicator');
        if (!dropIndicator) return;

        const afterElement = this.getDragAfterElement(container, y);
        
        if (afterElement && afterElement !== dropIndicator) {
            afterElement.before(dropIndicator);
        } else if (!afterElement) {
            container.append(dropIndicator);
        }
        
        dropIndicator.classList.add('active');
    }

    getDragAfterElement(container, y) {
        const cards = [...container.querySelectorAll('.card:not(.dragging)')]
            .filter(card => {
                const dropIndicator = container.querySelector('.drop-indicator');
                return card !== dropIndicator;
            });
        
        return cards.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            }
            return closest;
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    processCardMove(cardId, fromColumn, toColumn, targetContainer) {
        const dropIndicator = targetContainer?.querySelector('.drop-indicator');
        
        let insertIndex = -1;
        if (dropIndicator?.nextElementSibling?.classList.contains('card')) {
            const nextCard = dropIndicator.nextElementSibling;
            const nextCardId = nextCard.dataset.cardId;
            if (nextCardId) {
                const nextCardIndex = this.cardManager.columns[toColumn]
                    .findIndex(card => card.id === nextCardId);
                if (nextCardIndex !== -1) {
                    insertIndex = nextCardIndex;
                }
            }
        }
        if (this.cardManager.moveCard(cardId, fromColumn, toColumn, insertIndex)) {
            this.domRenderer.renderBoard();
        }
    }

    hideAllDropIndicators() {
        document.querySelectorAll('.drop-indicator').forEach(ind => {
            ind.classList.remove('active');
        });
        document.querySelectorAll('.cards-container').forEach(cont => {
            cont.classList.remove('drag-over');
        });
    }

    hideDropIndicator(container) {
        container.querySelector('.drop-indicator')?.classList.remove('active');
    }
}