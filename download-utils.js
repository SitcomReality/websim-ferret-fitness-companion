/**
 * Utility functions for image downloads in Ferret Fitness Companion
 */

/**
 * Converts an HTML element to a downloadable image
 * @param {HTMLElement} element - The DOM element to convert to an image
 * @param {string} filename - The name of the downloaded file
 */
function downloadElementAsImage(element, filename) {
    // Create a clone of the element to avoid modifying the original
    const clone = element.cloneNode(true);
    const container = document.createElement('div');
    container.appendChild(clone);
    
    // Apply styles to ensure proper rendering
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    document.body.appendChild(container);
    
    // Use html2canvas to convert the element to canvas
    html2canvas(clone, {
        backgroundColor: null,
        useCORS: true,
        scale: 2 // Higher quality
    }).then(canvas => {
        // Convert canvas to data URL and initiate download
        const imageUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = filename;
        link.href = imageUrl;
        link.click();
        
        // Clean up
        document.body.removeChild(container);
    }).catch(error => {
        console.error('Error generating image:', error);
        notificationSystem.error('Could not generate image. Please try again.');
    });
}

export { downloadElementAsImage };