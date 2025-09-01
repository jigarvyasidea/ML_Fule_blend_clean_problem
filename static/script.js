document.addEventListener('DOMContentLoaded', function() {
    // Initialize the properties inputs
    initializePropertiesInputs();
    
    // Add event listeners
    document.getElementById('predict-btn').addEventListener('click', makePrediction);
    document.getElementById('generate-random').addEventListener('click', generateRandomValues);
    
    // Add fraction validation
    const fractionInputs = document.querySelectorAll('[id$="-fraction"]');
    fractionInputs.forEach(input => {
        input.addEventListener('input', validateFractions);
    });
});

function initializePropertiesInputs() {
    const container = document.getElementById('properties-inputs');
    container.innerHTML = '';
    
    const grid = document.createElement('div');
    grid.className = 'properties-grid';
    
    for (let comp = 1; comp <= 5; comp++) {
        const componentDiv = document.createElement('div');
        componentDiv.className = 'component-properties';
        
        const title = document.createElement('h4');
        title.textContent = `Component ${comp}`;
        componentDiv.appendChild(title);
        
        for (let prop = 1; prop <= 10; prop++) {
            const propertyDiv = document.createElement('div');
            propertyDiv.className = 'property-input';
            
            const label = document.createElement('label');
            label.textContent = `Property ${prop}:`;
            label.setAttribute('for', `comp${comp}-prop${prop}`);
            
            const input = document.createElement('input');
            input.type = 'number';
            input.step = '0.001';
            input.id = `comp${comp}-prop${prop}`;
            input.value = '0.0';
            
            propertyDiv.appendChild(label);
            propertyDiv.appendChild(input);
            componentDiv.appendChild(propertyDiv);
        }
        
        grid.appendChild(componentDiv);
    }
    
    container.appendChild(grid);
}

function validateFractions() {
    const fractionInputs = document.querySelectorAll('[id$="-fraction"]');
    let total = 0;
    
    fractionInputs.forEach(input => {
        total += parseFloat(input.value) || 0;
    });
    
    // Visual feedback for fraction sum
    fractionInputs.forEach(input => {
        if (Math.abs(total - 1.0) > 0.001) {
            input.style.borderColor = '#f59e0b';
        } else {
            input.style.borderColor = '#10b981';
        }
    });
}

function generateRandomValues() {
    // Generate random fractions that sum to 1
    const fractions = generateRandomFractions();
    
    // Set fraction values
    for (let i = 1; i <= 5; i++) {
        document.getElementById(`comp${i}-fraction`).value = fractions[i-1].toFixed(3);
    }
    
    // Generate random property values (normalized between -2 and 2)
    for (let comp = 1; comp <= 5; comp++) {
        for (let prop = 1; prop <= 10; prop++) {
            const randomValue = (Math.random() - 0.5) * 4; // Range: -2 to 2
            document.getElementById(`comp${comp}-prop${prop}`).value = randomValue.toFixed(3);
        }
    }
    
    validateFractions();
}

function generateRandomFractions() {
    // Generate 5 random numbers
    let randoms = [];
    for (let i = 0; i < 5; i++) {
        randoms.push(Math.random());
    }
    
    // Normalize to sum to 1
    const sum = randoms.reduce((a, b) => a + b, 0);
    return randoms.map(r => r / sum);
}

async function makePrediction() {
    const predictBtn = document.getElementById('predict-btn');
    const resultsDiv = document.getElementById('results');
    
    // Disable button and show loading
    predictBtn.disabled = true;
    predictBtn.textContent = 'Predicting...';
    resultsDiv.innerHTML = '<p class="loading">Making prediction...</p>';
    
    try {
        // Collect input data
        const data = {};
        
        // Component fractions
        for (let i = 1; i <= 5; i++) {
            const value = parseFloat(document.getElementById(`comp${i}-fraction`).value) || 0;
            data[`Component${i}_fraction`] = value;
        }
        
        // Component properties
        for (let comp = 1; comp <= 5; comp++) {
            for (let prop = 1; prop <= 10; prop++) {
                const value = parseFloat(document.getElementById(`comp${comp}-prop${prop}`).value) || 0;
                data[`Component${comp}_Property${prop}`] = value;
            }
        }
        
        // Make API call
        const response = await fetch('/api/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayResults(result.predictions);
        } else {
            throw new Error(result.error || 'Prediction failed');
        }
        
    } catch (error) {
        console.error('Error making prediction:', error);
        resultsDiv.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    } finally {
        // Re-enable button
        predictBtn.disabled = false;
        predictBtn.textContent = 'Predict Properties';
    }
}

function displayResults(predictions) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = '';
    
    for (let i = 1; i <= 10; i++) {
        const propertyName = `BlendProperty${i}`;
        const value = predictions[propertyName];
        
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        const title = document.createElement('h4');
        title.textContent = `Blend Property ${i}`;
        
        const valueSpan = document.createElement('div');
        valueSpan.className = 'value';
        valueSpan.textContent = value.toFixed(6);
        
        resultItem.appendChild(title);
        resultItem.appendChild(valueSpan);
        resultsDiv.appendChild(resultItem);
    }
}

