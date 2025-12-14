import CardManager from './CardManager.js';
import DomRenderer from './DomRenderer.js';
import DragDropManager from './DragDropManager.js';
import ModalManager from './ModalManager.js';
import NotificationManager from './NotificationManager.js';

export default class Trello {
    constructor() {
        this.cardManager = new CardManager();
        this.domRenderer = new DomRenderer(this.cardManager);
        this.dragDropManager = new DragDropManager(this.cardManager, this.domRenderer);
        this.modalManager = new ModalManager(this.cardManager, this.domRenderer, this);
        this.notificationManager = new NotificationManager();
        
        this.init();
    }

    init() {
        this.domRenderer.renderBoard();
        this.setupEventListeners();
        this.dragDropManager.setupDragAndDrop();
        this.modalManager.setupModalListeners();
    }

    setupEventListeners() {
        document.addEventListener('click', this.handleDocumentClick.bind(this));
        
        document.getElementById('clearAllBtn').addEventListener('click', async () => {
            const confirmed = await this.notificationManager.confirm(
                'Are you sure you want to delete ALL cards? This action cannot be undone.',
                'Delete All',
                'Cancel'
            );
            
            if (confirmed) {
                this.cardManager.clearAllCards();
                this.domRenderer.renderBoard();
                this.notificationManager.success('All cards have been deleted');
            }
        });
    }

    handleDocumentClick(e) {
        if (e.target.closest('.add-card-btn')) {
            const btn = e.target.closest('.add-card-btn');
            const column = btn.dataset.column;
            if (column) {
                this.modalManager.openCardModal(null, column);
            }
        }
        
        if (e.target.closest('.delete-card')) {
            const cardElement = e.target.closest('.card');
            const cardId = cardElement.dataset.cardId;
            const columnId = cardElement.dataset.column;
            
            if (cardId && columnId) {
                this.domRenderer.animateCardRemoval(cardId, async () => {
                    try {
                        this.cardManager.deleteCard(cardId, columnId);
                        this.domRenderer.renderBoard();
                        this.notificationManager.success('Card deleted successfully');
                    } catch (error) {
                        this.notificationManager.error('Error deleting card');
                    }
                });
            }
        }
    }
    
    showNotification(message, type = 'info') {
        this.notificationManager.show(message, type);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Trello();
});