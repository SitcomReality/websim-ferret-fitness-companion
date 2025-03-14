// Main application state
const state = {
    goal: null,
    logs: [],
    initialized: false,
    theme: localStorage.getItem('ferretFitnessTheme') || 'light'
};

// DOM Elements
const elements = {
    goalSetup: document.getElementById('goal-setup'),
    progressTracker: document.getElementById('progress-tracker'),
    historyCard: document.getElementById('history-card'),
    goalForm: document.getElementById('goal-form'),
    logForm: document.getElementById('log-form'),
    startWeightDisplay: document.getElementById('start-weight-display'),
    currentWeightDisplay: document.getElementById('current-weight-display'),
    goalWeightDisplay: document.getElementById('goal-weight-display'),
    segmentsContainer: document.getElementById('segments-container'),
    ferretMarker: document.getElementById('ferret-marker'),
    goalMarker: document.getElementById('goal-marker'),
    historyPawPrints: document.getElementById('history-paw-prints'),
    historyContainer: document.getElementById('history-container'),
    tipText: document.getElementById('tip-text'),
    shareProgress: document.getElementById('share-progress'),
    resetJourney: document.getElementById('reset-journey'),
    shareModal: document.getElementById('share-modal'),
    closeButton: document.querySelector('.close-button'),
    downloadShare: document.getElementById('download-share'),
    shareText: document.getElementById('share-text')
};

// Initialize application
function init() {
    loadData();
    setupEventListeners();
    
    if (state.initialized) {
        showProgressTracker();
        updateUI();
    }
}

// Load data from local storage
function loadData() {
    const savedGoal = localStorage.getItem('ferretFitnessGoal');
    const savedLogs = localStorage.getItem('ferretFitnessLogs');
    
    if (savedGoal) {
        state.goal = JSON.parse(savedGoal);
        state.initialized = true;
    }
    
    if (savedLogs) {
        state.logs = JSON.parse(savedLogs);
    }
}

// Save data to local storage
function saveData() {
    localStorage.setItem('ferretFitnessGoal', JSON.stringify(state.goal));
    localStorage.setItem('ferretFitnessLogs', JSON.stringify(state.logs));
}

// Setup event listeners
function setupEventListeners() {
    // Goal form submission
    elements.goalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const startingWeight = parseFloat(document.getElementById('starting-weight').value);
        const targetWeight = parseFloat(document.getElementById('target-weight').value);
        
        // Basic validation
        if (Math.abs(startingWeight - targetWeight) > 20) {
            notificationSystem.warning("For safety, please set a goal within 20kg of your starting weight.");
            return;
        }
        
        // Set goal
        state.goal = {
            startWeight: startingWeight,
            targetWeight: targetWeight,
            isGain: targetWeight > startingWeight,
            createdAt: new Date().toISOString()
        };
        
        // Add first log
        addWeightLog(startingWeight, "Starting weight");
        
        state.initialized = true;
        saveData();
        showProgressTracker();
        updateUI();
    });
    
    // Log form submission
    elements.logForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const weight = parseFloat(document.getElementById('current-weight').value);
        const notes = document.getElementById('log-notes').value;
        
        addWeightLog(weight, notes);
        document.getElementById('current-weight').value = '';
        document.getElementById('log-notes').value = '';
        
        saveData();
        updateUI();
        generateTip();
    });
    
    // Share button
    elements.shareProgress.addEventListener('click', function() {
        elements.shareModal.classList.remove('hidden');
        updateShareCard();
    });
    
    // Close modal
    elements.closeButton.addEventListener('click', function() {
        elements.shareModal.classList.add('hidden');
    });
    
    // Reset journey
    elements.resetJourney.addEventListener('click', function() {
        const confirmId = notificationSystem.warning("Are you sure you want to reset your journey? All data will be lost.", 10000);
        
        // Create confirmation buttons
        const notification = document.getElementById(confirmId);
        if (notification) {
            const buttonContainer = document.createElement('div');
            buttonContainer.style.marginTop = '10px';
            buttonContainer.style.display = 'flex';
            buttonContainer.style.gap = '10px';
            
            const confirmButton = document.createElement('button');
            confirmButton.className = 'btn warning';
            confirmButton.textContent = 'Reset';
            confirmButton.style.marginRight = '10px';
            
            const cancelButton = document.createElement('button');
            cancelButton.className = 'btn secondary';
            cancelButton.textContent = 'Cancel';
            
            buttonContainer.appendChild(confirmButton);
            buttonContainer.appendChild(cancelButton);
            notification.querySelector('.notification-message').appendChild(buttonContainer);
            
            // Clear auto-close timeout
            notification.querySelector('.notification-progress').style.animation = 'none';
            
            confirmButton.addEventListener('click', function() {
                resetApplication();
                notificationSystem.close(confirmId);
            });
            
            cancelButton.addEventListener('click', function() {
                notificationSystem.close(confirmId);
            });
        }
    });
    
    // Download share
    elements.downloadShare.addEventListener('click', function() {
        const shareCard = document.getElementById('share-card');
        downloadElementAsImage(shareCard, 'ferret-fitness-achievement.png');
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === elements.shareModal) {
            elements.shareModal.classList.add('hidden');
        }
    });
    
    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Apply saved theme on load
    applyTheme(state.theme);
}

// Add a weight log
function addWeightLog(weight, notes = "") {
    const log = {
        date: new Date().toISOString(),
        weight: weight,
        notes: notes
    };
    
    state.logs.push(log);
    
    // Check for milestone
    const latestMilestone = checkForMilestone(log);
    if (latestMilestone) {
        celebrateMilestone(latestMilestone);
    }
}

// Show progress tracker
function showProgressTracker() {
    elements.goalSetup.classList.add('hidden');
    elements.progressTracker.classList.remove('hidden');
    elements.historyCard.classList.remove('hidden');
}

// Update UI with current state
function updateUI() {
    if (!state.initialized || !state.goal) return;
    
    const currentWeight = state.logs.length > 0 ? state.logs[state.logs.length - 1].weight : state.goal.startWeight;
    
    // Update weight displays
    elements.startWeightDisplay.textContent = `Start: ${state.goal.startWeight}kg`;
    elements.currentWeightDisplay.textContent = `Current: ${currentWeight}kg`;
    elements.goalWeightDisplay.textContent = `Goal: ${state.goal.targetWeight}kg`;
    
    // Update progress bar
    updateProgressBar();
    
    // Update history
    updateHistoryLogs();
    
    // Update paw prints
    updatePawPrints();
}

// Update progress bar
function updateProgressBar() {
    const { startWeight, targetWeight } = state.goal;
    const currentWeight = state.logs.length > 0 ? state.logs[state.logs.length - 1].weight : startWeight;
    
    // Clear segments
    elements.segmentsContainer.innerHTML = '';
    
    // Calculate total journey and segments
    const totalJourney = Math.abs(targetWeight - startWeight);
    const segmentSize = 0.5; // 0.5kg per segment
    const segmentCount = Math.ceil(totalJourney / segmentSize);
    
    // Create segments
    for (let i = 0; i < segmentCount; i++) {
        const segment = document.createElement('div');
        segment.className = 'segment';
        
        // Mark completed segments
        const segmentValue = startWeight + (i * segmentSize * (targetWeight > startWeight ? 1 : -1));
        if ((targetWeight > startWeight && segmentValue <= currentWeight) || 
            (targetWeight < startWeight && segmentValue >= currentWeight)) {
            segment.classList.add('completed');
        }
        
        elements.segmentsContainer.appendChild(segment);
    }
    
    // Position ferret marker
    const progressPercentage = calculateProgressPercentage(currentWeight);
    elements.ferretMarker.style.left = `${progressPercentage}%`;
}

// Calculate progress percentage
function calculateProgressPercentage(currentWeight) {
    const { startWeight, targetWeight } = state.goal;
    const totalJourney = Math.abs(targetWeight - startWeight);
    const progress = Math.abs(currentWeight - startWeight);
    
    return Math.min(100, Math.max(0, (progress / totalJourney) * 100));
}

// Update paw prints for history visualization
function updatePawPrints() {
    elements.historyPawPrints.innerHTML = '';
    
    state.logs.forEach((log, index) => {
        if (index === 0) return; // Skip the first log (starting weight)
        
        const pawPrint = document.createElement('div');
        pawPrint.className = 'paw-print';
        
        // Position paw print based on weight
        const position = calculateProgressPercentage(log.weight);
        pawPrint.style.left = `${position}%`;
        
        // Add paw print SVG
        pawPrint.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 100 100">
                <path d="M30,50 C35,30 45,30 50,50 C55,30 65,30 70,50 C75,70 65,70 50,60 C35,70 25,70 30,50 Z" fill="var(--primary-color)" />
            </svg>
            <div class="paw-tooltip">
                <strong>${formatDate(log.date)}</strong><br>
                Weight: ${log.weight}kg<br>
                ${log.notes ? `Notes: ${log.notes}` : ''}
            </div>
        `;
        
        elements.historyPawPrints.appendChild(pawPrint);
    });
}

// Update history logs
function updateHistoryLogs() {
    elements.historyContainer.innerHTML = '';
    
    // Display logs in reverse chronological order
    [...state.logs].reverse().forEach(log => {
        const logItem = document.createElement('div');
        logItem.className = 'history-item';
        
        logItem.innerHTML = `
            <div>
                <div class="history-date">${formatDate(log.date)}</div>
                ${log.notes ? `<div class="history-notes">${log.notes}</div>` : ''}
            </div>
            <div class="history-weight">${log.weight}kg</div>
        `;
        
        elements.historyContainer.appendChild(logItem);
    });
}

// Generate a tip based on progress
function generateTip() {
    if (state.logs.length < 2) {
        elements.tipText.textContent = "Log your weight regularly to track your progress!";
        return;
    }
    
    const currentLog = state.logs[state.logs.length - 1];
    const previousLog = state.logs[state.logs.length - 2];
    const weightDifference = currentLog.weight - previousLog.weight;
    
    let tip = "";
    
    // Check if goal is to gain or lose weight
    const isGainGoal = state.goal.targetWeight > state.goal.startWeight;
    
    // Calculate consecutive logging days
    const consecutiveDays = calculateConsecutiveDays();
    
    // Generate appropriate tip
    if (consecutiveDays >= 7) {
        tip = `Amazing! You've logged ${consecutiveDays} days in a row - that's commitment! 🌟`;
    } else if (Math.abs(weightDifference) < 0.1) {
        // Plateau
        tip = "Maintenance is progress too! How about trying a new healthy recipe this week? 🍲";
    } else if ((isGainGoal && weightDifference > 0) || (!isGainGoal && weightDifference < 0)) {
        // Progress toward goal
        tip = `Great job! You're ${Math.abs(weightDifference).toFixed(1)}kg closer to your goal! Maybe celebrate with a short nature walk? 🌳`;
    } else {
        // Movement away from goal
        tip = "Every journey has its ups and downs. Remember, consistency matters more than any single day! 💪";
    }
    
    elements.tipText.textContent = tip;
}

// Check for milestone
function checkForMilestone(log) {
    if (state.logs.length < 2) return null;
    
    const previousLog = state.logs[state.logs.length - 2];
    const weightDifference = log.weight - previousLog.weight;
    const isGainGoal = state.goal.targetWeight > state.goal.startWeight;
    
    // Check if crossed a 0.5kg threshold
    const prevSegment = Math.floor(previousLog.weight * 2) / 2;
    const currentSegment = Math.floor(log.weight * 2) / 2;
    
    if (prevSegment !== currentSegment) {
        // Check if the change is in the right direction
        if ((isGainGoal && weightDifference > 0) || (!isGainGoal && weightDifference < 0)) {
            return {
                type: "segment",
                value: Math.abs(weightDifference)
            };
        }
    }
    
    return null;
}

// Celebrate milestone
function celebrateMilestone(milestone) {
    if (milestone.type === "segment") {
        launchParticles();
        
        setTimeout(() => {
            notificationSystem.success(`🎉 Congratulations! You've reached a new 0.5kg mark on your journey!`);
        }, 500);
    }
}

// Launch particles
function launchParticles() {
    particleSystem.emit('50%', '60%', 100, {
        types: ['circle', 'square', 'emoji'],
        emojis: ['🎉', '✨', '🎊', '🌟', '💫', '⭐', '🏆'],
        colors: [
            'var(--primary-color)', 
            'var(--secondary-color)', 
            'var(--accent-color)', 
            'var(--success-color)'
        ]
    });
}

// Calculate consecutive logging days
function calculateConsecutiveDays() {
    if (state.logs.length < 2) return state.logs.length;
    
    let consecutiveDays = 1;
    let previousDate = new Date(state.logs[state.logs.length - 1].date);
    
    for (let i = state.logs.length - 2; i >= 0; i--) {
        const currentDate = new Date(state.logs[i].date);
        const dayDifference = Math.floor((previousDate - currentDate) / (1000 * 60 * 60 * 24));
        
        if (dayDifference === 1) {
            consecutiveDays++;
            previousDate = currentDate;
        } else {
            break;
        }
    }
    
    return consecutiveDays;
}

// Update share card
function updateShareCard() {
    if (state.logs.length < 2) {
        elements.shareText.textContent = "I've started my wellness journey with Ferret Fitness Companion!";
        return;
    }
    
    const firstLog = state.logs[0];
    const latestLog = state.logs[state.logs.length - 1];
    const totalChange = latestLog.weight - firstLog.weight;
    const isGainGoal = state.goal.targetWeight > state.goal.startWeight;
    
    if ((isGainGoal && totalChange > 0) || (!isGainGoal && totalChange < 0)) {
        elements.shareText.textContent = `I've ${isGainGoal ? 'gained' : 'lost'} ${Math.abs(totalChange).toFixed(1)}kg on my wellness journey! 🎉`;
    } else {
        elements.shareText.textContent = "I'm committed to my wellness journey with Ferret Fitness Companion!";
    }
}

// Reset application
function resetApplication() {
    localStorage.removeItem('ferretFitnessGoal');
    localStorage.removeItem('ferretFitnessLogs');
    
    state.goal = null;
    state.logs = [];
    state.initialized = false;
    
    elements.progressTracker.classList.add('hidden');
    elements.historyCard.classList.add('hidden');
    elements.goalSetup.classList.remove('hidden');
    
    document.getElementById('starting-weight').value = '';
    document.getElementById('target-weight').value = '';
}

// Helper function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

// Toggle theme between light and dark
function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(state.theme);
    localStorage.setItem('ferretFitnessTheme', state.theme);
}

// Apply theme to document
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    
    // Update theme toggle icon
    const themeToggle = document.getElementById('theme-toggle');
    if (theme === 'dark') {
        themeToggle.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
        `;
    } else {
        themeToggle.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
        `;
    }
}

import { particleSystem } from './particles.js';
import { notificationSystem } from './notifications.js';
import { downloadElementAsImage } from './download-utils.js';

// Initialize the application
document.addEventListener('DOMContentLoaded', init);