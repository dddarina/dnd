export default class CardManager {
    constructor() {
        this.columns = {
            todo: [],
            progress: [],
            done: []
        };
        this.loadFromStorage();
    }

    static get VALID_COLUMNS() {
        return ['todo', 'progress', 'done'];
    }

    static get MAX_TEXT_LENGTH() {
        return 500;
    }

    loadFromStorage() {
        const saved = localStorage.getItem('trello-board');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.columns = this.validateColumns(data.columns) || this.columns;
            } catch (e) {
                console.error('Error loading from LocalStorage:', e);
                localStorage.removeItem('trello-board');
            }
        }
    }

    validateColumns(columns) {
        if (!columns || typeof columns !== 'object') return null;
        
        const validated = {};
        CardManager.VALID_COLUMNS.forEach(columnId => {
            if (Array.isArray(columns[columnId])) {
                validated[columnId] = columns[columnId].filter(card => 
                    card && 
                    typeof card === 'object' &&
                    card.id && 
                    typeof card.id === 'string' &&
                    card.text && 
                    typeof card.text === 'string'
                );
            } else {
                validated[columnId] = [];
            }
        });
        return validated;
    }

    saveToStorage() {
        const data = {
            columns: this.columns,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        try {
            localStorage.setItem('trello-board', JSON.stringify(data));
        } catch (e) {
            console.error('Error saving to LocalStorage:', e);
            if (e.name === 'QuotaExceededError') {
                this.handleStorageQuotaExceeded();
            }
        }
    }

    handleStorageQuotaExceeded() {
        const totalCards = this.getTotalCardCount();
        if (totalCards > 50) {
            CardManager.VALID_COLUMNS.forEach(columnId => {
                this.columns[columnId] = this.columns[columnId].slice(-10);
            });
            this.saveToStorage();
        }
    }

    generateCardId() {
        return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }

    createCard(text, column) {
        if (!CardManager.VALID_COLUMNS.includes(column)) {
            throw new Error(`Invalid column: ${column}`);
        }
        
        const trimmedText = String(text || '').trim();
        if (!trimmedText) {
            throw new Error('Card text cannot be empty');
        }
        
        if (trimmedText.length > CardManager.MAX_TEXT_LENGTH) {
            throw new Error(`Text exceeds maximum length of ${CardManager.MAX_TEXT_LENGTH} characters`);
        }

        const newCard = {
            id: this.generateCardId(),
            text: trimmedText,
            createdAt: new Date().toISOString(),
            column: column,
            isNew: true 
        };
        
        this.columns[column].push(newCard);
        this.saveToStorage();
        return { ...newCard }; 
    }

    updateCard(cardId, columnId, text) {
        if (!CardManager.VALID_COLUMNS.includes(columnId)) {
            throw new Error(`Invalid column: ${columnId}`);
        }
        
        const trimmedText = String(text || '').trim();
        if (!trimmedText) {
            throw new Error('Card text cannot be empty');
        }
        
        if (trimmedText.length > CardManager.MAX_TEXT_LENGTH) {
            throw new Error(`Text exceeds maximum length of ${CardManager.MAX_TEXT_LENGTH} characters`);
        }

        const cardIndex = this.columns[columnId].findIndex(card => card.id === cardId);
        if (cardIndex === -1) return false;

        this.columns[columnId] = this.columns[columnId].map((card, index) => 
            index === cardIndex 
                ? {
                    ...card,
                    text: trimmedText,
                    updatedAt: new Date().toISOString()
                }
                : card
        );
        
        this.saveToStorage();
        return true;
    }

    deleteCard(cardId, columnId) {
        if (!CardManager.VALID_COLUMNS.includes(columnId)) {
            throw new Error(`Invalid column: ${columnId}`);
        }

        this.columns[columnId] = this.columns[columnId].filter(card => card.id !== cardId);
        this.saveToStorage();
    }

    moveCard(cardId, fromColumn, toColumn, insertIndex = -1) {
        if (!CardManager.VALID_COLUMNS.includes(fromColumn) || 
            !CardManager.VALID_COLUMNS.includes(toColumn)) {
            throw new Error('Invalid column specified');
        }

        const cardIndex = this.columns[fromColumn].findIndex(card => card.id === cardId);
        if (cardIndex === -1) return false;

        const cardToMove = this.columns[fromColumn][cardIndex];
        
        const movedCard = {
            ...cardToMove,
            column: toColumn,
            movedAt: new Date().toISOString()
        };

        const newFromColumn = this.columns[fromColumn].filter((_, index) => index !== cardIndex);
        
        let newToColumn;
        if (insertIndex === -1 || insertIndex >= this.columns[toColumn].length) {
            newToColumn = [...this.columns[toColumn], movedCard];
        } else {
            newToColumn = [
                ...this.columns[toColumn].slice(0, insertIndex),
                movedCard,
                ...this.columns[toColumn].slice(insertIndex)
            ];
        }

        this.columns = {
            ...this.columns,
            [fromColumn]: newFromColumn,
            [toColumn]: newToColumn
        };
        
        this.saveToStorage();
        return true;
    }

    getColumnCount(columnId) {
        if (!CardManager.VALID_COLUMNS.includes(columnId)) {
            return 0;
        }
        return this.columns[columnId]?.length || 0;
    }

    getCard(cardId, columnId) {
        if (!CardManager.VALID_COLUMNS.includes(columnId)) {
            return null;
        }
        const card = this.columns[columnId]?.find(card => card.id === cardId);
        return card ? { ...card } : null; 
    }

    getAllCards() {
        return CardManager.VALID_COLUMNS.reduce((acc, columnId) => {
            return [...acc, ...this.columns[columnId].map(card => ({ ...card }))];
        }, []);
    }

    getTotalCardCount() {
        return CardManager.VALID_COLUMNS.reduce((total, columnId) => {
            return total + (this.columns[columnId]?.length || 0);
        }, 0);
    }

    clearAllCards() {
        this.columns = CardManager.VALID_COLUMNS.reduce((acc, columnId) => {
            acc[columnId] = [];
            return acc;
        }, {});
        this.saveToStorage();
    }
}