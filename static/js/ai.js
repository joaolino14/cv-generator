document.addEventListener('DOMContentLoaded', function() {
    
    // ===== GLOBAL VARIABLES =====
    let generatedPortfolio = null;
    let currentTemplate = 'dark';
    
   
    const form = document.getElementById('form-input');
    const previewBox = document.querySelector('.preview-box');
    const codeEditor = document.getElementById('code-editor');
    const templateSelect = document.getElementById('template');
    
    // Download buttons
    const zipBtn = document.getElementById('zipBtn');

    // ===== TEMPLATE PREVIEW ON CHANGE =====
    templateSelect.addEventListener('change', function() {
        currentTemplate = this.value;
        showTemplatePreview(currentTemplate);
    });

    // ===== SHOW TEMPLATE PREVIEW =====
    function showTemplatePreview(template) {
        const iframe = document.getElementById('preview-frame');
        const doc = iframe.contentDocument || iframe.contentWindow.document;


        const templates = {
            dark: `
                <div style="background: #1a1a1a; color: #fff; padding: 20px; border-radius: 8px;">
                    <h2>🌙 Dark Mode Template</h2>
                    <p>Template dengan tema gelap, cocok untuk developer modern</p>
                    <div style="display: flex; gap: 10px; margin-top: 10px;">
                         <span style="background: #f38200ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">HTML</span>
                        <span style="background: #b700ffff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">CSS</span>
                        <span style="background: #f5a623ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">JS</span>
                    </div>
                </div>
            `,
            minimal: `
                <div style="background: #fff; color: #333; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                    <h2>✨ Minimalis Template</h2>
                    <p>Template bersih dan sederhana, fokus pada konten</p>
                    <div style="display: flex; gap: 10px; margin-top: 10px;">
                        <span style="background: #f38200ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">HTML</span>
                        <span style="background: #b700ffff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">CSS</span>
                        <span style="background: #f5a623ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">JS</span>
                    </div>
                </div>
            `,
            modern: `
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 20px; border-radius: 12px;">
                    <h2>🚀 Modern Template</h2>
                    <p>Template dengan gradient dan efek modern</p>
                    <div style="display: flex; gap: 10px; margin-top: 10px;">
                         <span style="background: #f38200ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">HTML</span>
                        <span style="background: #b700ffff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">CSS</span>
                        <span style="background: #f5a623ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">JS</span>
                    </div>
                </div>
            `,
            animated: `
                <div style="background: #fff; color: #333; padding: 20px; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); animation: pulse 2s infinite;">
                    <h2>⚡ Animasi Template</h2>
                    <p>Template dengan animasi dan efek interaktif</p>
                    <div style="display: flex; gap: 10px; margin-top: 10px;">
                         <span style="background: #f38200ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">HTML</span>
                        <span style="background: #b700ffff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">CSS</span>
                        <span style="background: #f5a623ff; padding: 5px 10px; border-radius: 3px; font-size: 12px;">JS</span>
                    </div>
                </div>
                <style>
             `
        };
        
        doc.open();
        doc.write(templates[template] || templates.dark);
        doc.close();
    }
        

    // Initialize with default template preview
    showTemplatePreview(currentTemplate);

    // ===== FORM SUBMISSION =====
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Generating...';
        submitBtn.disabled = true;
        
        // Collect form data
        const formData = new FormData(form);
        const portfolioData = {
            name: formData.get('name'),
            bio: formData.get('bio'),
            skills: formData.get('skills'),
            projects: formData.get('projects'),
            github: formData.get('github'),
            linkedin: formData.get('linkedin'),
            template: formData.get('template')
        };

        try {
            // Send request to Flask backend
            const response = await fetch('/api/generate-portfolio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(portfolioData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                generatedPortfolio = result.data;
                displayPortfolio(result.data);
                showNotification('Portfolio berhasil digenerate!', 'success');
            } else {
                throw new Error(result.message || 'Failed to generate portfolio');
            }
            
        } catch (error) {
            console.error('Error:', error);
            showNotification('Gagal generate portfolio: ' + error.message, 'error');
        } finally {
            // Reset button state
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    const previewFrame = document.getElementById('preview-frame');

    // ===== DISPLAY GENERATED PORTFOLIO =====
    function displayPortfolio(portfolioData) {
        const doc = previewFrame.contentDocument || previewFrame.contentWindow.document;

        doc.open();
        doc.write(portfolioData.preview || portfolioData.html || '');
        doc.close();
        
        codeEditor.textContent = portfolioData.html || portfolioData.code || '';
        
        enableDownloadButtons();
        
        document.getElementById('preview').scrollIntoView({ behavior: 'smooth' });
    }

    codeEditor.addEventListener('input', function() {
        debounce(updatePreview, 500)();
    });
    
    function updatePreview() {
        const code = codeEditor.value;
        if (code.trim()) {
            const doc = previewFrame.contentDocument || previewFrame.contentWindow.document;
            doc.open();
            doc.write(code);
            doc.close();
        }
    }

    
    function enableDownloadButtons() {
        zipBtn.disabled = false;
    }

    // Download ZIP
    zipBtn.addEventListener('click', async function() {
        if (!generatedPortfolio) {
            showNotification('Silakan generate portfolio terlebih dahulu', 'warning');
            return;
        }
        
        this.textContent = 'Downloading...';
        this.disabled = true;
        
        try {
            const response = await fetch('/api/download-portfolio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    html: codeEditor.value,
                    template: currentTemplate,
                    portfolioData: generatedPortfolio
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to download portfolio');
            }
            
            // Download file
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'portfolio.zip';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            showNotification('Portfolio berhasil didownload!', 'success');
            
        } catch (error) {
            console.error('Download error:', error);
            showNotification('Gagal download portfolio', 'error');
        } finally {
            this.textContent = 'Download ZIP';
            this.disabled = false;
        }
    });

    
    // ===== UTILITY FUNCTIONS =====
    
    // Debounce function
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Show notification
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        // Set background color based on type
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196F3'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        
        // Add to DOM
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
        
        // Click to dismiss
        notification.addEventListener('click', () => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        });
    }

    // ===== FORM VALIDATION =====
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', validateInput);
        input.addEventListener('input', clearValidationError);
    });

    function validateInput(event) {
        const input = event.target;
        const value = input.value.trim();
        
        // Remove existing error styling
        input.classList.remove('error');
        
        if (!value) {
            input.classList.add('error');
            showFieldError(input, 'Field ini wajib diisi');
        }
    }

    function clearValidationError(event) {
        const input = event.target;
        input.classList.remove('error');
        const errorMsg = input.parentNode.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.remove();
        }
    }

    function showFieldError(input, message) {
        const existingError = input.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.textContent = message;
            return;
        }
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #f44336;
            font-size: 12px;
            margin-top: 5px;
        `;
        
        input.parentNode.appendChild(errorDiv);
    }

    // ===== INITIAL SETUP =====
    // Disable download buttons initially
    zipBtn.disabled = true;
    netlifyBtn.disabled = true;
    vercelBtn.disabled = true;
    githubBtn.disabled = true;
    
    console.log('AI Portfolio Generator initialized');
});