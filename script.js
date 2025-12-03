// Image path
const IMAGE_PATH = './assets/image.jpeg';

// Canvas elements
let redCanvas, greenCanvas, blueCanvas;
let redCtx, greenCtx, blueCtx;

// Image dimensions
let imgWidth, imgHeight;
let displayWidth, displayHeight;

// Dragging state
let isDragging = false;
let currentCanvas = null;
let dragOffset = { x: 0, y: 0 };
let startPos = { x: 0, y: 0 };

// Initial positions (with slight offsets, relative to container center)
let positions = {
    red: { x: 0, y: 0 },
    green: { x: 0, y: 0 },
    blue: { x: 0, y: 0 }
};

// Container center offset (will be calculated after image loads)
let containerCenter = { x: 0, y: 0 };

// Calculate display size based on viewport
function calculateDisplaySize(originalWidth, originalHeight) {
    // Get available space (accounting for margins)
    const maxWidth = window.innerWidth - 40; // Leave some margin
    const maxHeight = window.innerHeight - 40; // Leave some margin
    
    // Calculate scale to fit within bounds while maintaining aspect ratio
    const scaleX = maxWidth / originalWidth;
    const scaleY = maxHeight / originalHeight;
    const scale = Math.min(scaleX, scaleY); // Allow scaling up or down
    
    return {
        width: Math.floor(originalWidth * scale),
        height: Math.floor(originalHeight * scale)
    };
}

// Load and process the image
function loadImage() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = function() {
        imgWidth = img.width;
        imgHeight = img.height;
        
        // Calculate display size based on viewport
        const displaySize = calculateDisplaySize(imgWidth, imgHeight);
        displayWidth = displaySize.width;
        displayHeight = displaySize.height;
        
        // Set canvas dimensions to display size
        [redCanvas, greenCanvas, blueCanvas].forEach(canvas => {
            canvas.width = displayWidth;
            canvas.height = displayHeight;
        });
        
        // Create temporary canvas with scaled image
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = displayWidth;
        tempCanvas.height = displayHeight;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(img, 0, 0, displayWidth, displayHeight);
        
        // Extract image data from scaled canvas
        const imageData = tempCtx.getImageData(0, 0, displayWidth, displayHeight);
        const data = imageData.data;
        
        // Create separate channel data
        const redData = new ImageData(displayWidth, displayHeight);
        const greenData = new ImageData(displayWidth, displayHeight);
        const blueData = new ImageData(displayWidth, displayHeight);
        
        // Extract RGB channels
        for (let i = 0; i < data.length; i += 4) {
            // Red channel (keep red, set green and blue to 0)
            redData.data[i] = data[i];         // R
            redData.data[i + 1] = 0;           // G
            redData.data[i + 2] = 0;           // B
            redData.data[i + 3] = data[i + 3]; // A
            
            // Green channel (keep green, set red and blue to 0)
            greenData.data[i] = 0;             // R
            greenData.data[i + 1] = data[i + 1]; // G
            greenData.data[i + 2] = 0;         // B
            greenData.data[i + 3] = data[i + 3]; // A
            
            // Blue channel (keep blue, set red and green to 0)
            blueData.data[i] = 0;              // R
            blueData.data[i + 1] = 0;          // G
            blueData.data[i + 2] = data[i + 2]; // B
            blueData.data[i + 3] = data[i + 3]; // A
        }
        
        // Draw channels to respective canvases
        redCtx.putImageData(redData, 0, 0);
        greenCtx.putImageData(greenData, 0, 0);
        blueCtx.putImageData(blueData, 0, 0);
        
        console.log('Channels drawn to canvases');
        console.log('Canvas dimensions:', displayWidth, 'x', displayHeight);
        console.log('Red canvas element:', redCanvas);
        console.log('Red canvas style:', redCanvas.style.cssText);
        
        // Calculate container center for positioning - use multiple attempts
        const container = document.querySelector('.canvas-container');
        
        const positionCanvases = () => {
            const containerRect = container.getBoundingClientRect();
            if (containerRect.width === 0 || containerRect.height === 0) {
                // Container not ready, try again
                setTimeout(positionCanvases, 50);
                return;
            }
            
            containerCenter.x = containerRect.width / 2;
            containerCenter.y = containerRect.height / 2;
            
            // Set initial positions with slight offsets from center
            positions.red.x = containerCenter.x - displayWidth / 2 - 20;
            positions.red.y = containerCenter.y - displayHeight / 2 - 20;
            positions.green.x = containerCenter.x - displayWidth / 2;
            positions.green.y = containerCenter.y - displayHeight / 2;
            positions.blue.x = containerCenter.x - displayWidth / 2 + 20;
            positions.blue.y = containerCenter.y - displayHeight / 2 + 20;
            
            // Set initial positions
            updatePositions();
            
            // Debug: log positions
            console.log('Container rect:', containerRect);
            console.log('Canvases positioned:', positions);
            console.log('Red canvas computed style:', window.getComputedStyle(redCanvas).left, window.getComputedStyle(redCanvas).top);
        };
        
        // Try positioning immediately, then with delay
        positionCanvases();
        setTimeout(positionCanvases, 100);
    };
    
    img.onerror = function() {
        console.error('Failed to load image:', IMAGE_PATH);
        // Try alternative paths
        const altPaths = [
            'assets/image.jpeg',
            '/assets/image.jpeg',
            './assets/image.jpg',
            'assets/image.jpg'
        ];
        let altIndex = 0;
        const tryAltPath = () => {
            if (altIndex < altPaths.length) {
                console.log('Trying alternative path:', altPaths[altIndex]);
                const newImg = new Image();
                newImg.crossOrigin = 'anonymous';
                newImg.onload = img.onload;
                newImg.onerror = () => {
                    altIndex++;
                    if (altIndex < altPaths.length) {
                        newImg.src = altPaths[altIndex];
                    } else {
                        alert('Failed to load image. Please make sure the image exists at assets/image.jpeg');
                    }
                };
                newImg.src = altPaths[altIndex];
            } else {
                alert('Failed to load image. Please make sure the image exists at assets/image.jpeg');
            }
        };
        tryAltPath();
    };
    
    console.log('Loading image from:', IMAGE_PATH);
    img.src = IMAGE_PATH;
}

// Update canvas positions
function updatePositions() {
    // Position canvases using left/top for reliability
    redCanvas.style.left = positions.red.x + 'px';
    redCanvas.style.top = positions.red.y + 'px';
    
    greenCanvas.style.left = positions.green.x + 'px';
    greenCanvas.style.top = positions.green.y + 'px';
    
    blueCanvas.style.left = positions.blue.x + 'px';
    blueCanvas.style.top = positions.blue.y + 'px';
}

// Get mouse/touch position relative to canvas container
function getMousePos(e) {
    const container = document.querySelector('.canvas-container');
    const rect = container.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
        x: clientX - rect.left,
        y: clientY - rect.top
    };
}

// Check if point is inside canvas using actual bounding rect
function isPointInCanvas(canvas, x, y) {
    const rect = canvas.getBoundingClientRect();
    const container = document.querySelector('.canvas-container');
    const containerRect = container.getBoundingClientRect();
    
    const canvasX = rect.left - containerRect.left;
    const canvasY = rect.top - containerRect.top;
    
    return x >= canvasX && x <= canvasX + rect.width &&
           y >= canvasY && y <= canvasY + rect.height;
}

// Mouse/touch down handler
function handlePointerDown(e) {
    // Only handle left mouse button or touch
    if (e.button !== undefined && e.button !== 0) return;
    
    const pos = getMousePos(e);
    startPos.x = pos.x;
    startPos.y = pos.y;
    
    // Check which canvas was clicked (check from top to bottom - blue, green, red)
    const canvases = [
        { canvas: blueCanvas, key: 'blue' },
        { canvas: greenCanvas, key: 'green' },
        { canvas: redCanvas, key: 'red' }
    ];
    
    for (let { canvas, key } of canvases) {
        if (isPointInCanvas(canvas, pos.x, pos.y)) {
            isDragging = true;
            currentCanvas = { canvas, key };
            canvas.classList.add('dragging');
            
            // Calculate offset from mouse position to canvas top-left
            dragOffset.x = pos.x - positions[key].x;
            dragOffset.y = pos.y - positions[key].y;
            
            // Prevent default behaviors
            e.preventDefault();
            e.stopPropagation();
            
            // Prevent text selection
            document.body.style.userSelect = 'none';
            document.body.style.webkitUserSelect = 'none';
            
            return;
        }
    }
}

// Mouse/touch move handler
function handlePointerMove(e) {
    if (!isDragging || !currentCanvas) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const pos = getMousePos(e);
    const { key } = currentCanvas;
    
    // Update position based on mouse position and offset
    positions[key].x = pos.x - dragOffset.x;
    positions[key].y = pos.y - dragOffset.y;
    
    updatePositions();
    
    // Request animation frame for smoother updates
    requestAnimationFrame(() => {
        // Position already updated
    });
}

// Mouse/touch up handler
function handlePointerUp(e) {
    if (isDragging && currentCanvas) {
        currentCanvas.canvas.classList.remove('dragging');
        isDragging = false;
        currentCanvas = null;
        
        // Re-enable text selection
        document.body.style.userSelect = '';
        document.body.style.webkitUserSelect = '';
    }
    
    e.preventDefault();
    e.stopPropagation();
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    redCanvas = document.getElementById('redChannel');
    greenCanvas = document.getElementById('greenChannel');
    blueCanvas = document.getElementById('blueChannel');
    
    redCtx = redCanvas.getContext('2d');
    greenCtx = greenCanvas.getContext('2d');
    blueCtx = blueCanvas.getContext('2d');
    
    // Add event listeners for mouse and touch
    const container = document.querySelector('.canvas-container');
    
    // Mouse events
    container.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('mousemove', handlePointerMove);
    document.addEventListener('mouseup', handlePointerUp);
    document.addEventListener('mouseleave', handlePointerUp); // Handle mouse leaving window
    
    // Touch events
    container.addEventListener('touchstart', handlePointerDown, { passive: false });
    document.addEventListener('touchmove', handlePointerMove, { passive: false });
    document.addEventListener('touchend', handlePointerUp, { passive: false });
    document.addEventListener('touchcancel', handlePointerUp, { passive: false });
    
    // Prevent context menu on long press
    container.addEventListener('contextmenu', (e) => e.preventDefault());
    
    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            if (imgWidth && imgHeight && displayWidth && displayHeight) {
                // Recalculate container center
                const container = document.querySelector('.canvas-container');
                const containerRect = container.getBoundingClientRect();
                containerCenter.x = containerRect.width / 2;
                containerCenter.y = containerRect.height / 2;
                
                // Recalculate display size
                const displaySize = calculateDisplaySize(imgWidth, imgHeight);
                displayWidth = displaySize.width;
                displayHeight = displaySize.height;
                
                // Update canvas dimensions
                [redCanvas, greenCanvas, blueCanvas].forEach(canvas => {
                    canvas.width = displayWidth;
                    canvas.height = displayHeight;
                });
                
                // Reload image with new size
                loadImage();
            }
        }, 250);
    });
    
    // Load the image
    loadImage();
});

