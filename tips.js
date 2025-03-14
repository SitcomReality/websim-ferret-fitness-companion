/**
 * Tips System for Ferret Fitness Companion
 * Contains all guidance messages shown to users
 */

// General tips
const GENERAL_TIPS = [
    "Try adding a short walk after dinner to boost your metabolism!",
    "Drinking water before meals can help with portion control.",
    "Celebrate non-scale victories like having more energy or sleeping better!",
    "Consider tracking how your clothes fit as another measure of progress.",
    "Remember that your weight can fluctuate 1-2kg daily due to water retention and food.",
    "How about trying a new healthy recipe this weekend?",
    "Consistency matters more than perfection in any wellness journey."
];

// Tips for when user is making progress toward goal
const PROGRESS_TIPS = [
    "You're making fantastic progress! Keep up the great work! 🌟",
    "Moving in the right direction! How about celebrating with a nature walk? 🌳",
    "Look at you go! Remember to take a moment to appreciate your consistency. 💪",
    "You're crushing your goals! Consider trying a new healthy recipe as a reward! 🍲",
    "Amazing progress! How are you feeling? Sometimes energy levels improve before the scale moves! ✨"
];

// Tips for plateaus
const PLATEAU_TIPS = [
    "Maintenance is progress too! How about trying a new healthy recipe this week? 🍲",
    "Your body might be adjusting to its new normal. Patience is key! 🧘",
    "Plateaus are normal! Maybe try varying your routine slightly? 🔄",
    "Sometimes progress isn't shown on the scale. Notice how your clothes fit or energy levels! 👚",
    "Holding steady is still winning! Maybe try a new healthy snack option this week? 🥗"
];

// Tips for movement away from goal
const SETBACK_TIPS = [
    "Every journey has its ups and downs. Consistency matters more than any single day! 💪",
    "Small detours don't change your destination. You've got this! 🛣️",
    "Remember that weight fluctuates naturally. Focus on your overall trend! 📈",
    "It's all part of the process. Be kind to yourself today! 💝",
    "Think of this as a learning opportunity. What strategies worked well before? 🧠"
];

// Tips for consecutive logging streaks
const STREAK_TIPS = [
    "Fantastic commitment! Your consistency is truly admirable! 🌟",
    "Your logging streak shows real dedication to your journey! 🏆",
    "Consistency is the key to success, and you're nailing it! 🔑",
    "Your dedication to tracking is impressive! This habit alone improves success rates! 📊",
    "What an amazing streak! Consistent tracking is a victory worth celebrating! 🎉"
];

function getRandomTip(tipArray) {
    return tipArray[Math.floor(Math.random() * tipArray.length)];
}

function generateTip(logs, goal) {
    if (!logs || logs.length < 2) {
        return "Log your weight regularly to track your progress!";
    }
    
    const currentLog = logs[logs.length - 1];
    const previousLog = logs[logs.length - 2];
    const weightDifference = currentLog.weight - previousLog.weight;
    
    // Check if goal is to gain or lose weight
    const isGainGoal = goal.targetWeight > goal.startWeight;
    
    // Calculate consecutive logging days
    const consecutiveDays = calculateConsecutiveDays(logs);
    
    // Generate appropriate tip
    if (consecutiveDays >= 7) {
        return `Amazing! You've logged ${consecutiveDays} days in a row - that's commitment! ${getRandomTip(STREAK_TIPS)}`;
    } else if (Math.abs(weightDifference) < 0.1) {
        // Plateau
        return getRandomTip(PLATEAU_TIPS);
    } else if ((isGainGoal && weightDifference > 0) || (!isGainGoal && weightDifference < 0)) {
        // Progress toward goal
        return `Great job! You're ${Math.abs(weightDifference).toFixed(1)}kg closer to your goal! ${getRandomTip(PROGRESS_TIPS)}`;
    } else {
        // Movement away from goal
        return getRandomTip(SETBACK_TIPS);
    }
}

// Calculate consecutive logging days
function calculateConsecutiveDays(logs) {
    if (logs.length < 2) return logs.length;
    
    let consecutiveDays = 1;
    let previousDate = new Date(logs[logs.length - 1].date);
    
    for (let i = logs.length - 2; i >= 0; i--) {
        const currentDate = new Date(logs[i].date);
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

export { generateTip };