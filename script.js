// Application State
        const state = {
            currentUser: null,
            cart: [],
            products: [
                { id: 1, name: "Butter Chicken", description: "Creamy tomato-based curry with tender chicken pieces", price: 299, category: "main", emoji: "🍛", available: true },
                { id: 2, name: "Biryani Platter", description: "Fragrant basmati rice with spiced meat and vegetables", price: 399, category: "main", emoji: "🍚", available: true },
                { id: 3, name: "Paneer Tikka", description: "Grilled cottage cheese marinated in spices", price: 249, category: "appetizer", emoji: "🧀", available: true },
                { id: 4, name: "Masala Dosa", description: "Crispy rice crepe filled with spiced potato curry", price: 159, category: "main", emoji: "🥞", available: true },
                { id: 5, name: "Gulab Jamun", description: "Sweet milk dumplings in sugar syrup", price: 99, category: "dessert", emoji: "🍮", available: true },
                { id: 6, name: "Masala Chai", description: "Traditional spiced tea with milk", price: 49, category: "beverage", emoji: "☕", available: true }
            ],
            orders: [],
            reservations: [],
            editingProduct: null
        };

        // Navigation
        function showSection(sectionId) {
            // Hide all sections
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            
            // Show target section
            document.getElementById(sectionId).classList.add('active');
            
            // Update navigation
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            
            event.target.classList.add('active');
            
            // Load section-specific content
            if (sectionId === 'menu') {
                renderMenu();
            } else if (sectionId === 'cart') {
                renderCart();
            }
        }

        // Menu Rendering
        function renderMenu() {
            const menuGrid = document.getElementById('menuGrid');
            menuGrid.innerHTML = '';

            state.products.filter(product => product.available).forEach(product => {
                const menuItem = document.createElement('div');
                menuItem.className = 'menu-item';
                menuItem.innerHTML = `
                    <div class="menu-item-image">
                        ${product.emoji}
                    </div>
                    <div class="menu-item-content">
                        <h3>${product.name}</h3>
                        <p>${product.description}</p>
                        <div class="menu-item-footer">
                            <span class="price">₹${product.price}</span>
                            <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
                        </div>
                    </div>
                `;
                menuGrid.appendChild(menuItem);
            });
        }

        // Cart Functions
        function addToCart(productId) {
            const product = state.products.find(p => p.id === productId);
            const existingItem = state.cart.find(item => item.id === productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                state.cart.push({ ...product, quantity: 1 });
            }
            
            updateCartCount();
            showNotification(`${product.name} added to cart!`);
        }

        function removeFromCart(productId) {
            const index = state.cart.findIndex(item => item.id === productId);
            if (index > -1) {
                state.cart.splice(index, 1);
                updateCartCount();
                renderCart();
            }
        }

        function updateQuantity(productId, change) {
            const item = state.cart.find(item => item.id === productId);
            if (item) {
                item.quantity += change;
                if (item.quantity <= 0) {
                    removeFromCart(productId);
                } else {
                    updateCartCount();
                    renderCart();
                }
            }
        }

        function updateCartCount() {
            const count = state.cart.reduce((total, item) => total + item.quantity, 0);
            document.getElementById('cartCount').textContent = count;
        }

        function renderCart() {
            const cartItems = document.getElementById('cartItems');
            
            if (state.cart.length === 0) {
                cartItems.innerHTML = `
                    <div class="empty-state">
                        <div class="icon">🛒</div>
                        <h3>Your cart is empty</h3>
                        <p>Add some delicious items from our menu!</p>
                        <button class="btn" onclick="showSection('menu')">Browse Menu</button>
                    </div>
                `;
                return;
            }

            const total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            cartItems.innerHTML = `
                <div class="cart-items">
                    ${state.cart.map(item => `
                        <div class="cart-item">
                            <div class="cart-item-info">
                                <h4>${item.emoji} ${item.name}</h4>
                                <p>₹${item.price} each</p>
                            </div>
                            <div class="cart-item-controls">
                                <div class="quantity-controls">
                                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                                    <span class="quantity">${item.quantity}</span>
                                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                                </div>
                                <span class="price">₹${item.price * item.quantity}</span>
                                <button class="btn btn-secondary" onclick="removeFromCart(${item.id})" style="padding: 0.5rem 1rem; font-size: 0.9rem;">Remove</button>
                            </div>
                        </div>
                    `).join('')}
                    <div class="cart-total">
                        <h3>Total: ₹${total}</h3>
                        <button class="btn" onclick="proceedToCheckout()" style="margin-top: 1rem;">Proceed to Checkout</button>
                    </div>
                </div>
            `;
        }

        function proceedToCheckout() {
            if (state.cart.length === 0) {
                showNotification('Your cart is empty!', 'error');
                return;
            }
            showSection('order');
        }

        // Form Handlers
        function handleOrderSubmit(event) {
            event.preventDefault();
            
            if (state.cart.length === 0) {
                showNotification('Please add items to your cart first!', 'error');
                return;
            }

            const formData = new FormData(event.target);
            const order = {
                id: Date.now(),
                customer: {
                    name: document.getElementById('customerName').value,
                    phone: document.getElementById('customerPhone').value,
                    email: document.getElementById('customerEmail').value,
                    address: document.getElementById('deliveryAddress').value
                },
                items: [...state.cart],
                total: state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                date: document.getElementById('orderDate').value,
                time: document.getElementById('orderTime').value,
                specialRequests: document.getElementById('specialRequests').value,
                status: 'pending',
                timestamp: new Date().toISOString()
            };

            state.orders.push(order);
            state.cart = [];
            updateCartCount();
            
            showNotification('Order placed successfully! We will contact you shortly.');
            event.target.reset();
            showSection('home');
        }

        function handleReservationSubmit(event) {
            event.preventDefault();

            const reservation = {
                id: Date.now(),
                customer: {
                    name: document.getElementById('resName').value,
                    phone: document.getElementById('resPhone').value,
                    email: document.getElementById('resEmail').value
                },
                event: {
                    date: document.getElementById('eventDate').value,
                    time: document.getElementById('eventTime').value,
                    guestCount: document.getElementById('guestCount').value,
                    type: document.getElementById('eventType').value,
                    location: document.getElementById('eventLocation').value
                },
                additionalInfo: document.getElementById('additionalInfo').value,
                status: 'pending',
                timestamp: new Date().toISOString()
            };

            state.reservations.push(reservation);
            
            showNotification('Reservation submitted successfully! We will contact you within 24 hours.');
            event.target.reset();
        }

        function handleLoginSubmit(event) {
            event.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            // Simple authentication (in real app, this would be server-side)
            if (username === 'admin' && password === 'admin123') {
                state.currentUser = { username: 'admin', role: 'admin' };
                closeModal('loginModal');
                showNotification('Welcome, Admin!');
                document.querySelector('.user-actions .btn').textContent = 'Logout';
                document.querySelector('.user-actions .btn').onclick = logout;
            } else {
                showNotification('Invalid credentials!', 'error');
            }
        }

        function logout() {
            state.currentUser = null;
            document.querySelector('.user-actions .btn').textContent = 'Login';
            document.querySelector('.user-actions .btn').onclick = showLoginModal;
            showNotification('Logged out successfully');
        }

        // Admin Functions
        function showManageProducts() {
            const adminContent = document.getElementById('adminContent');
            adminContent.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h3>Manage Products</h3>
                    <button class="btn" onclick="showProductModal()">Add New Product</button>
                </div>
                <div class="admin-grid">
                    ${state.products.map(product => `
                        <div class="admin-card">
                            <div class="icon">${product.emoji}</div>
                            <h4>${product.name}</h4>
                            <p>₹${product.price}</p>
                            <p style="font-size: 0.9rem; color: #666;">${product.description}</p>
                            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; justify-content: center;">
                                <button class="btn btn-secondary" onclick="editProduct(${product.id})" style="padding: 0.5rem 1rem; font-size: 0.9rem;">Edit</button>
                                <button class="btn" onclick="toggleProduct(${product.id})" style="padding: 0.5rem 1rem; font-size: 0.9rem;">
                                    ${product.available ? 'Disable' : 'Enable'}
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        function showViewOrders() {
            const adminContent = document.getElementById('adminContent');
            
            if (state.orders.length === 0) {
                adminContent.innerHTML = `
                    <div class="empty-state">
                        <div class="icon">📋</div>
                        <h3>No orders yet</h3>
                        <p>Orders will appear here once customers start placing them.</p>
                    </div>
                `;
                return;
            }

            adminContent.innerHTML = `
                <h3>Recent Orders</h3>
                <div style="margin-top: 2rem;">
                    ${state.orders.map(order => `
                        <div class="cart-items" style="margin-bottom: 2rem;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 2px solid #eee;">
                                <div>
                                    <h4>Order #${order.id}</h4>
                                    <p style="color: #666; margin: 0;">${new Date(order.timestamp).toLocaleString()}</p>
                                </div>
                                <span class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.9rem; text-transform: capitalize;">${order.status}</span>
                            </div>
                            <div style="margin-bottom: 1rem;">
                                <strong>Customer:</strong> ${order.customer.name}<br>
                                <strong>Phone:</strong> ${order.customer.phone}<br>
                                <strong>Email:</strong> ${order.customer.email}<br>
                                <strong>Address:</strong> ${order.customer.address}<br>
                                <strong>Delivery Date:</strong> ${order.date} at ${order.time}
                            </div>
                            <div style="margin-bottom: 1rem;">
                                <strong>Items:</strong>
                                ${order.items.map(item => `
                                    <div style="margin: 0.5rem 0; padding-left: 1rem;">
                                        ${item.emoji} ${item.name} × ${item.quantity} = ₹${item.price * item.quantity}
                                    </div>
                                `).join('')}
                            </div>
                            <div style="text-align: right; font-size: 1.2rem; font-weight: bold; color: #ff6b35;">
                                Total: ₹${order.total}
                            </div>
                            ${order.specialRequests ? `<div style="margin-top: 1rem;"><strong>Special Requests:</strong> ${order.specialRequests}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            `;
        }

        function showViewReservations() {
            const adminContent = document.getElementById('adminContent');
            
            if (state.reservations.length === 0) {
                adminContent.innerHTML = `
                    <div class="empty-state">
                        <div class="icon">📅</div>
                        <h3>No reservations yet</h3>
                        <p>Reservation requests will appear here.</p>
                    </div>
                `;
                return;
            }

            adminContent.innerHTML = `
                <h3>Reservation Requests</h3>
                <div style="margin-top: 2rem;">
                    ${state.reservations.map(reservation => `
                        <div class="cart-items" style="margin-bottom: 2rem;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 2px solid #eee;">
                                <div>
                                    <h4>Reservation #${reservation.id}</h4>
                                    <p style="color: #666; margin: 0;">${new Date(reservation.timestamp).toLocaleString()}</p>
                                </div>
                                <span class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.9rem; text-transform: capitalize;">${reservation.status}</span>
                            </div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                                <div>
                                    <strong>Customer:</strong> ${reservation.customer.name}<br>
                                    <strong>Phone:</strong> ${reservation.customer.phone}<br>
                                    <strong>Email:</strong> ${reservation.customer.email}
                                </div>
                                <div>
                                    <strong>Event Date:</strong> ${reservation.event.date}<br>
                                    <strong>Event Time:</strong> ${reservation.event.time}<br>
                                    <strong>Guests:</strong> ${reservation.event.guestCount}<br>
                                    <strong>Type:</strong> ${reservation.event.type}
                                </div>
                            </div>
                            <div style="margin-bottom: 1rem;">
                                <strong>Location:</strong> ${reservation.event.location}
                            </div>
                            ${reservation.additionalInfo ? `<div><strong>Additional Info:</strong> ${reservation.additionalInfo}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            `;
        }

        function showAnalytics() {
            const totalOrders = state.orders.length;
            const totalReservations = state.reservations.length;
            const totalRevenue = state.orders.reduce((sum, order) => sum + order.total, 0);
            const popularItems = {};
            
            state.orders.forEach(order => {
                order.items.forEach(item => {
                    popularItems[item.name] = (popularItems[item.name] || 0) + item.quantity;
                });
            });

            const topItem = Object.entries(popularItems).sort((a, b) => b[1] - a[1])[0];

            const adminContent = document.getElementById('adminContent');
            adminContent.innerHTML = `
                <h3>Business Analytics</h3>
                <div class="admin-grid" style="margin-top: 2rem;">
                    <div class="admin-card">
                        <div class="icon">📦</div>
                        <h4>Total Orders</h4>
                        <p style="font-size: 2rem; font-weight: bold; color: #ff6b35;">${totalOrders}</p>
                    </div>
                    <div class="admin-card">
                        <div class="icon">📅</div>
                        <h4>Reservations</h4>
                        <p style="font-size: 2rem; font-weight: bold; color: #ff6b35;">${totalReservations}</p>
                    </div>
                    <div class="admin-card">
                        <div class="icon">💰</div>
                        <h4>Total Revenue</h4>
                        <p style="font-size: 2rem; font-weight: bold; color: #ff6b35;">₹${totalRevenue}</p>
                    </div>
                    <div class="admin-card">
                        <div class="icon">⭐</div>
                        <h4>Top Item</h4>
                        <p style="font-size: 1.5rem; font-weight: bold; color: #ff6b35;">
                            ${topItem ? `${topItem[0]} (${topItem[1]} sold)` : 'No data yet'}
                        </p>
                    </div>
                </div>
            `;
        }

        // Product Management
        function showProductModal(productId = null) {
            state.editingProduct = productId;
            const modal = document.getElementById('productModal');
            const title = document.getElementById('productModalTitle');
            
            if (productId) {
                const product = state.products.find(p => p.id === productId);
                title.textContent = 'Edit Product';
                document.getElementById('productName').value = product.name;
                document.getElementById('productDescription').value = product.description;
                document.getElementById('productPrice').value = product.price;
                document.getElementById('productCategory').value = product.category;
                document.getElementById('productEmoji').value = product.emoji;
            } else {
                title.textContent = 'Add Product';
                document.getElementById('productForm').reset();
            }
            
            modal.style.display = 'block';
        }

        function editProduct(productId) {
            showProductModal(productId);
        }

        function toggleProduct(productId) {
            const product = state.products.find(p => p.id === productId);
            product.available = !product.available;
            showNotification(`${product.name} ${product.available ? 'enabled' : 'disabled'} successfully`);
            showManageProducts();
        }

        function handleProductSubmit(event) {
            event.preventDefault();
            
            const productData = {
                name: document.getElementById('productName').value,
                description: document.getElementById('productDescription').value,
                price: parseFloat(document.getElementById('productPrice').value),
                category: document.getElementById('productCategory').value,
                emoji: document.getElementById('productEmoji').value || '🍽️',
                available: true
            };

            if (state.editingProduct) {
                const index = state.products.findIndex(p => p.id === state.editingProduct);
                state.products[index] = { ...state.products[index], ...productData };
                showNotification('Product updated successfully!');
            } else {
                const newProduct = {
                    id: Date.now(),
                    ...productData
                };
                state.products.push(newProduct);
                showNotification('Product added successfully!');
            }

            closeModal('productModal');
            showManageProducts();
        }

        // Modal Functions
        function showLoginModal() {
            document.getElementById('loginModal').style.display = 'block';
        }

        function closeModal(modalId) {
            document.getElementById(modalId).style.display = 'none';
        }

        // Notification System
        function showNotification(message, type = 'success') {
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'error' ? '#f8d7da' : '#d1edff'};
                color: ${type === 'error' ? '#721c24' : '#0c5460'};
                padding: 1rem 1.5rem;
                border-radius: 10px;
                border: 1px solid ${type === 'error' ? '#f5c6cb' : '#bee5eb'};
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                z-index: 1001;
                font-weight: 500;
                max-width: 300px;
                animation: slideInRight 0.3s ease;
            `;
            notification.textContent = message;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }

        // Event Listeners
        document.addEventListener('DOMContentLoaded', function() {
            // Initialize the app
            renderMenu();
            updateCartCount();
            
            // Set minimum date for orders and reservations to today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('orderDate').min = today;
            document.getElementById('eventDate').min = today;
            
            // Form event listeners
            document.getElementById('orderForm').addEventListener('submit', handleOrderSubmit);
            document.getElementById('reservationForm').addEventListener('submit', handleReservationSubmit);
            document.getElementById('loginForm').addEventListener('submit', handleLoginSubmit);
            document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
            
            // Close modals when clicking outside
            window.addEventListener('click', function(event) {
                const modals = document.querySelectorAll('.modal');
                modals.forEach(modal => {
                    if (event.target === modal) {
                        modal.style.display = 'none';
                    }
                });
            });
            
            // Add CSS animations
            const style = document.createElement('style');
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        });

        // Demo data for testing
        function addDemoData() {
            // Add a demo order
            state.orders.push({
                id: 1001,
                customer: {
                    name: "Priya Sharma",
                    phone: "+91-9876543210",
                    email: "priya@example.com",
                    address: "123 MG Road, Bangalore, Karnataka 560001"
                },
                items: [
                    { id: 1, name: "Butter Chicken", emoji: "🍛", price: 299, quantity: 2 },
                    { id: 6, name: "Masala Chai", emoji: "☕", price: 49, quantity: 3 }
                ],
                total: 745,
                date: "2025-08-15",
                time: "19:00",
                specialRequests: "Please make it medium spicy",
                status: "confirmed",
                timestamp: new Date(Date.now() - 86400000).toISOString()
            });

            // Add a demo reservation
            state.reservations.push({
                id: 2001,
                customer: {
                    name: "Rajesh Kumar",
                    phone: "+91-9123456789",
                    email: "rajesh@example.com"
                },
                event: {
                    date: "2025-08-20",
                    time: "18:00",
                    guestCount: "26-50",
                    type: "wedding",
                    location: "Green Gardens Banquet Hall, New Delhi"
                },
                additionalInfo: "Need vegetarian menu for all guests. Setup required by 5 PM.",
                status: "pending",
                timestamp: new Date(Date.now() - 172800000).toISOString()
            });
        }

        // Initialize with demo data
        setTimeout(addDemoData, 1000);