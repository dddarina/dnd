export default class NotificationManager {
    constructor() {
        this.container = null;
        this.notificationQueue = [];
        this.isShowing = false;
        this.init();
    }

    init() {
        this.createContainer();
    }

    createContainer() {
        this.container = document.createElement('div');
        this.container.className = 'notifications-container';
        document.body.append(this.container);
    }

    show(message, type = 'info', duration = 3000) {
        const notification = {
            id: Date.now(),
            message,
            type,
            duration
        };

        this.notificationQueue.push(notification);
        
        if (!this.isShowing) {
            this.processQueue();
        }
    }

    processQueue() {
        if (this.notificationQueue.length === 0) {
            this.isShowing = false;
            return;
        }

        this.isShowing = true;
        const notification = this.notificationQueue.shift();
        this.displayNotification(notification);
    }

    displayNotification({ id, message, type, duration }) {
        const notificationElement = document.createElement('div');
        notificationElement.className = `notification notification-${type}`;
        notificationElement.setAttribute('data-id', id);
        
        const icon = this.getIcon(type);
        notificationElement.innerHTML = `
            <div class="notification-icon">${icon}</div>
            <div class="notification-content">${this.escapeHtml(message)}</div>
            <button class="notification-close" aria-label="Close notification">
                <span class="material-icons">close</span>
            </button>
        `;

        this.container.append(notificationElement);

        requestAnimationFrame(() => {
            notificationElement.classList.add('show');
        });

        const autoClose = setTimeout(() => {
            this.closeNotification(notificationElement);
        }, duration);

        const closeBtn = notificationElement.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            clearTimeout(autoClose);
            this.closeNotification(notificationElement);
        });

        notificationElement.addEventListener('click', (e) => {
            if (!e.target.closest('.notification-close')) {
                clearTimeout(autoClose);
                this.closeNotification(notificationElement);
            }
        });
    }

    getIcon(type) {
        const icons = {
            success: '<span class="material-icons">check_circle</span>',
            error: '<span class="material-icons">error</span>',
            warning: '<span class="material-icons">warning</span>',
            info: '<span class="material-icons">info</span>',
            question: '<span class="material-icons">help</span>'
        };
        return icons[type] || icons.info;
    }

    closeNotification(element) {
        element.classList.remove('show');
        element.classList.add('hide');
        
        setTimeout(() => {
            element.remove();
            setTimeout(() => this.processQueue(), 100);
        }, 300);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    success(message, duration = 3000) {
        this.show(message, 'success', duration);
    }

    error(message, duration = 4000) {
        this.show(message, 'error', duration);
    }

    warning(message, duration = 3500) {
        this.show(message, 'warning', duration);
    }

    info(message, duration = 3000) {
        this.show(message, 'info', duration);
    }

    confirm(message, confirmText = 'Yes', cancelText = 'No') {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'confirm-overlay';
            
            const dialog = document.createElement('div');
            dialog.className = 'confirm-dialog';
            dialog.setAttribute('role', 'dialog');
            dialog.setAttribute('aria-modal', 'true');
            dialog.setAttribute('aria-labelledby', 'confirm-title');
            
            dialog.innerHTML = `
                <div class="confirm-header">
                    <span class="material-icons">help</span>
                    <h3 id="confirm-title">Confirmation</h3>
                </div>
                <div class="confirm-body">
                    <p>${this.escapeHtml(message)}</p>
                </div>
                <div class="confirm-footer">
                    <button class="btn secondary confirm-cancel" type="button">
                        ${cancelText}
                    </button>
                    <button class="btn danger confirm-ok" type="button">
                        ${confirmText}
                    </button>
                </div>
            `;
            
            overlay.append(dialog);
            document.body.append(overlay);
            
            requestAnimationFrame(() => {
                overlay.classList.add('show');
                dialog.classList.add('show');
            });
            
            const cancelBtn = dialog.querySelector('.confirm-cancel');
            cancelBtn.focus();
            
            const handleConfirm = (result) => {
                overlay.classList.remove('show');
                dialog.classList.remove('show');
                
                setTimeout(() => {
                    overlay.remove();
                    resolve(result);
                }, 300);
            };
            
            dialog.querySelector('.confirm-ok').addEventListener('click', () => handleConfirm(true));
            dialog.querySelector('.confirm-cancel').addEventListener('click', () => handleConfirm(false));
            
            const handleKeydown = (e) => {
                if (e.key === 'Escape') {
                    handleConfirm(false);
                    document.removeEventListener('keydown', handleKeydown);
                }
            };
            
            document.addEventListener('keydown', handleKeydown);
            
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    handleConfirm(false);
                }
            });
        });
    }
}