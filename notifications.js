/**
 * Notification System for Ferret Fitness Companion
 * Handles custom notifications to replace browser alerts
 */

class NotificationSystem {
    constructor() {
        this.container = document.getElementById('notification-container');
        this.notifications = [];
    }

    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const id = 'notification-' + Date.now();
        notification.id = id;
        
        notification.innerHTML = `
            <div class="notification-message">${message}</div>
            <span class="notification-close">&times;</span>
            <div class="notification-progress"></div>
        `;
        
        this.container.appendChild(notification);
        this.notifications.push(id);
        
        // Add event listener for close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            this.close(id);
        });
        
        // Auto-close after duration
        setTimeout(() => {
            this.close(id);
        }, duration);
        
        return id;
    }
    
    success(message, duration = 5000) {
        return this.show(message, 'success', duration);
    }
    
    info(message, duration = 5000) {
        return this.show(message, 'info', duration);
    }
    
    warning(message, duration = 5000) {
        return this.show(message, 'warning', duration);
    }
    
    error(message, duration = 5000) {
        return this.show(message, 'error', duration);
    }
    
    close(id) {
        const notification = document.getElementById(id);
        if (!notification) return;
        
        notification.style.animation = 'slideOut 0.3s forwards';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
            this.notifications = this.notifications.filter(nId => nId !== id);
        }, 300);
    }
    
    closeAll() {
        const notifications = [...this.notifications];
        notifications.forEach(id => this.close(id));
    }
}

// Create a singleton instance
const notificationSystem = new NotificationSystem();

export { notificationSystem };