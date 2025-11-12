// Datos de productos RCD
const productos = [
    {
        id: 1,
        nombre: "Áridos de Hormigón Reciclado",
        descripcion: "Material granular obtenido del reciclaje de hormigón, ideal para bases y sub-bases de carreteras.",
        precio: 95000,
        categoria: "hormigon",
        imagen: "fas fa-cube",
        unidad: "tonelada",
        stock: 25
    },
    {
        id: 2,
        nombre: "Cerámica Triturada",
        descripcion: "Cerámica procesada y clasificada, perfecta para drenajes y rellenos.",
        precio: 68000,
        categoria: "ceramica",
        imagen: "fas fa-square",
        unidad: "tonelada",
        stock: 18
    },
    {
        id: 3,
        nombre: "Material Mixto RCD",
        descripcion: "Mezcla de diferentes materiales reciclados, versátil para múltiples aplicaciones.",
        precio: 83000,
        categoria: "mixto",
        imagen: "fas fa-th",
        unidad: "tonelada",
        stock: 30
    },
    {
        id: 4,
        nombre: "Grava Reciclada",
        descripcion: "Grava obtenida del procesamiento de escombros, ideal para construcción sostenible.",
        precio: 113000,
        categoria: "hormigon",
        imagen: "fas fa-circle",
        unidad: "tonelada",
        stock: 12
    },
    {
        id: 5,
        nombre: "Arena de Demolición",
        descripcion: "Arena fina procesada a partir de materiales de demolición seleccionados.",
        precio: 105000,
        categoria: "mixto",
        imagen: "fas fa-circle",
        unidad: "tonelada",
        stock: 20
    },
    {
        id: 6,
        nombre: "Azulejos Reciclados",
        descripcion: "Azulejos procesados y clasificados para uso en jardinería y decoración.",
        precio: 57000,
        categoria: "ceramica",
        imagen: "fas fa-square",
        unidad: "tonelada",
        stock: 16
    }
];

// Variables globales
let carrito = [];
let filtroActual = 'all';
let opcionEnvio = 'pickup'; // 'pickup' | 'delivery'
let distanciaKm = 0;
let direccionEnvio = '';

// Helpers de stock
function obtenerStockDisponible(productoId) {
    const producto = productos.find(p => p.id === productoId);
    const enCarrito = carrito.find(i => i.id === productoId);
    const enCarritoCantidad = enCarrito ? enCarrito.cantidad : 0;
    return Math.max(0, (producto?.stock || 0) - enCarritoCantidad);
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    cargarProductos();
    cargarEventListeners();
    actualizarContadorCarrito();

    // Estado del header al hacer scroll (estética futurista)
    const header = document.querySelector('.header');
    function updateHeaderOnScroll() {
        if (!header) return;
        if (window.scrollY > 8) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
    updateHeaderOnScroll();
    window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });

    // Canvas de partículas neon
    const canvas = document.getElementById('neonBg');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let w, h, rafId;
        const particles = [];
        const NUM = 70;

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        function rand(min, max) { return Math.random() * (max - min) + min; }
        function init() {
            particles.length = 0;
            for (let i = 0; i < NUM; i++) {
                particles.push({
                    x: rand(0, w),
                    y: rand(0, h),
                    vx: rand(-0.3, 0.3),
                    vy: rand(-0.3, 0.3),
                    r: rand(1, 2.4),
                    hue: rand(180, 300),
                    alpha: rand(0.25, 0.6)
                });
            }
        }
        init();

        function step() {
            ctx.clearRect(0, 0, w, h);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > w) p.vx *= -1;
                if (p.y < 0 || p.y > h) p.vy *= -1;

                ctx.beginPath();
                const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 12);
                grad.addColorStop(0, `hsla(${p.hue}, 100%, 60%, ${p.alpha})`);
                grad.addColorStop(1, 'transparent');
                ctx.fillStyle = grad;
                ctx.arc(p.x, p.y, p.r * 12, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${p.alpha})`;
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
            // Conectar partículas cercanas
            ctx.lineWidth = 1;
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const a = particles[i], b = particles[j];
                    const dx = a.x - b.x, dy = a.y - b.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < 140 * 140) {
                        const alpha = 0.08 * (1 - d2 / (140 * 140));
                        ctx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }
            rafId = requestAnimationFrame(step);
        }
        step();

        // Limpieza cuando sea necesario
        window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
    }
});

// Cargar productos en la página
function cargarProductos() {
    const productsGrid = document.getElementById('productsGrid');
    const productosFiltrados = filtroActual === 'all' 
        ? productos 
        : productos.filter(producto => producto.categoria === filtroActual);

    productsGrid.innerHTML = productosFiltrados.map(producto => {
        const remaining = obtenerStockDisponible(producto.id);
        const agotado = remaining === 0;
        const low = remaining > 0 && remaining <= 5;
        const disableAttr = agotado ? 'disabled' : '';
        const maxCantidad = Math.max(1, Math.min(100, remaining || 1));
        return `
        <div class="product-card" data-category="${producto.categoria}">
            <div class="product-image">
                <i class="${producto.imagen}"></i>
            </div>
            <h3 class="product-title">${producto.nombre}</h3>
            <p class="product-description">${producto.descripcion}</p>
            <div class="product-price">$${producto.precio.toLocaleString('es-CO')} / ${producto.unidad}</div>
            <div class="stock-info ${low ? 'low' : ''}">${agotado ? 'Agotado' : `Disponibles: ${remaining}`}</div>
            <div class="product-quantity">
                <button class="quantity-btn" onclick="cambiarCantidad(${producto.id}, -1)" ${disableAttr}>-</button>
                <input type="number" class="quantity-input" id="qty-${producto.id}" value="1" min="1" max="${maxCantidad}" ${agotado ? 'disabled' : ''}>
                <button class="quantity-btn" onclick="cambiarCantidad(${producto.id}, 1)" ${disableAttr}>+</button>
            </div>
            <button class="add-to-cart" onclick="agregarAlCarrito(${producto.id})" ${disableAttr}>
                <i class="fas fa-cart-plus"></i> Añadir al Carrito
            </button>
        </div>`;
    }).join('');
}

// Cargar event listeners
function cargarEventListeners() {
    // Filtros de productos
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filtroActual = this.dataset.filter;
            cargarProductos();
        });
    });

    // Menú hamburguesa
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });

    // Cerrar menú al hacer clic en enlace
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
        });
    });

    // Modal del carrito
    const cartIcon = document.querySelector('.cart-icon');
    const modal = document.getElementById('cartModal');
    const closeBtn = document.querySelector('.close');

    cartIcon.addEventListener('click', function() {
        mostrarCarrito();
    });

    closeBtn.addEventListener('click', function() {
        cerrarCarrito();
    });

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            cerrarCarrito();
        }
    });

    // Formulario de contacto
    const contactForm = document.getElementById('contactForm');
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        enviarMensaje();
    });

    // Smooth scrolling para enlaces de navegación
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Cambiar cantidad de producto
function cambiarCantidad(id, cambio) {
    const input = document.getElementById(`qty-${id}`);
    if (!input) return;
    const disponible = obtenerStockDisponible(id);
    if (disponible < 1) {
        mostrarNotificacion('Sin stock disponible para este producto');
        return;
    }
    const nuevaCantidad = Math.min(Math.max(1, parseInt(input.value) + cambio), Math.min(100, disponible));
    input.value = nuevaCantidad;
}

// Agregar producto al carrito
function agregarAlCarrito(id) {
    const producto = productos.find(p => p.id === id);
    const cantidad = parseInt(document.getElementById(`qty-${id}`).value);
    
    const itemExistente = carrito.find(item => item.id === id);
    
    const disponible = obtenerStockDisponible(id);
    if (disponible <= 0) {
        mostrarNotificacion('Este producto está agotado');
        cargarProductos();
        return;
    }
    const cantidadAAgregar = Math.min(cantidad, disponible);
    if (cantidadAAgregar < cantidad) {
        mostrarNotificacion(`Solo quedaban ${disponible} ${producto.unidad}${disponible > 1 ? 's' : ''}. Se añadieron ${cantidadAAgregar}.`);
    }
    if (itemExistente) {
        itemExistente.cantidad += cantidadAAgregar;
    } else {
        carrito.push({
            ...producto,
            cantidad: cantidadAAgregar
        });
    }
    
    actualizarContadorCarrito();
    mostrarNotificacion(`${producto.nombre} añadido al carrito`);
    cargarProductos();
    
    // Resetear cantidad a 1
    document.getElementById(`qty-${id}`).value = 1;
}

// Actualizar contador del carrito
function actualizarContadorCarrito() {
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    document.querySelector('.cart-count').textContent = totalItems;
}

// Mostrar carrito
function mostrarCarrito() {
    const modal = document.getElementById('cartModal');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const shippingOptions = document.getElementById('shippingOptions');
    const subtotalValue = document.getElementById('subtotalValue');
    const shippingValue = document.getElementById('shippingValue');
    const grandTotalValue = document.getElementById('grandTotalValue');

    if (carrito.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #7f8c8d;">Tu carrito está vacío</p>';
        cartTotal.textContent = '$0';
        if (shippingOptions) shippingOptions.style.display = 'none';
    } else {
        if (shippingOptions) shippingOptions.style.display = 'block';
        cartItems.innerHTML = carrito.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.nombre}</div>
                    <div class="cart-item-price">$${item.precio.toLocaleString('es-CO')} / ${item.unidad}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="cambiarCantidadCarrito(${item.id}, -1)">-</button>
                    <span>${item.cantidad}</span>
                    <button class="quantity-btn" onclick="cambiarCantidadCarrito(${item.id}, 1)">+</button>
                    <button class="quantity-btn" onclick="eliminarDelCarrito(${item.id})" style="background: #e74c3c; margin-left: 10px;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        const envio = calcularEnvio();
        const total = subtotal + envio;
        if (subtotalValue) subtotalValue.textContent = `$${subtotal.toLocaleString('es-CO')}`;
        if (shippingValue) shippingValue.textContent = `$${envio.toLocaleString('es-CO')}`;
        if (grandTotalValue) grandTotalValue.textContent = `$${total.toLocaleString('es-CO')}`;
        cartTotal.textContent = `$${total.toLocaleString('es-CO')}`;

        conectarControlesEnvio();
    }

    modal.style.display = 'block';
}

// Cerrar carrito
function cerrarCarrito() {
    document.getElementById('cartModal').style.display = 'none';
}

// Cambiar cantidad en el carrito
function cambiarCantidadCarrito(id, cambio) {
    const item = carrito.find(item => item.id === id);
    const producto = productos.find(p => p.id === id);
    
    if (item) {
        const nuevaCantidad = item.cantidad + cambio;
        if (nuevaCantidad <= 0) {
            eliminarDelCarrito(id);
        } else {
            if (nuevaCantidad > producto.stock) {
                item.cantidad = producto.stock;
                mostrarNotificacion(`Límite de disponibilidad alcanzado (${producto.stock} ${producto.unidad}${producto.stock > 1 ? 's' : ''})`);
            } else {
                item.cantidad = nuevaCantidad;
            }
            mostrarCarrito();
            actualizarContadorCarrito();
            cargarProductos();
        }
    }
}

// Eliminar producto del carrito
function eliminarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);
    mostrarCarrito();
    actualizarContadorCarrito();
}

// Conectar radio buttons e inputs de envío
function conectarControlesEnvio() {
    const pickup = document.getElementById('shippingPickup');
    const delivery = document.getElementById('shippingDelivery');
    const deliveryFields = document.getElementById('deliveryFields');
    const addressInput = document.getElementById('shippingAddress');
    const distanceInput = document.getElementById('shippingDistance');

    if (pickup && delivery && deliveryFields) {
        pickup.checked = opcionEnvio === 'pickup';
        delivery.checked = opcionEnvio === 'delivery';
        deliveryFields.style.display = opcionEnvio === 'delivery' ? 'grid' : 'none';

        pickup.onchange = () => {
            opcionEnvio = 'pickup';
            deliveryFields.style.display = 'none';
            mostrarCarrito();
        };
        delivery.onchange = () => {
            opcionEnvio = 'delivery';
            deliveryFields.style.display = 'grid';
            mostrarCarrito();
        };
    }

    if (addressInput) {
        addressInput.value = direccionEnvio || '';
        addressInput.oninput = (e) => {
            direccionEnvio = e.target.value;
        };
    }

    if (distanceInput) {
        distanceInput.value = distanciaKm > 0 ? String(distanciaKm) : '';
        distanceInput.oninput = (e) => {
            const val = parseInt(e.target.value || '0', 10);
            distanciaKm = isNaN(val) ? 0 : Math.max(0, val);
            // Recalcular en vivo
            mostrarCarrito();
        };
    }
}

// Calcular costo de envío en función de distancia y toneladas
function calcularEnvio() {
    if (carrito.length === 0) return 0;
    if (opcionEnvio !== 'delivery') return 0;

    // Total de toneladas pedidas
    const totalToneladas = carrito.reduce((sum, item) => sum + (item.cantidad || 0), 0);
    // Tarifa base + por km + por tonelada (ajustable)
    const tarifaBase = 15000; // COP
    const costoPorKm = 2500; // COP por km
    const costoPorTonelada = 8000; // COP por tonelada

    const km = Math.max(0, distanciaKm || 0);
    let costo = tarifaBase + (costoPorKm * km) + (costoPorTonelada * totalToneladas);

    // Descuento por volumen
    if (totalToneladas >= 15) {
        costo *= 0.85; // 15% off
    } else if (totalToneladas >= 8) {
        costo *= 0.9; // 10% off
    }

    // Recargo por distancia
    if (km > 40) {
        costo *= 1.12; // 12% extra
    } else if (km > 20) {
        costo *= 1.06; // 6% extra
    }

    return Math.round(costo);
}

// Finalizar pedido
function checkout() {
    if (carrito.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }
    if (opcionEnvio === 'delivery') {
        if (!distanciaKm || distanciaKm <= 0) {
            alert('Por favor, ingresa la distancia en kilómetros para calcular el domicilio.');
            return;
        }
        if (!direccionEnvio || direccionEnvio.trim().length < 5) {
            alert('Por favor, ingresa una dirección de entrega válida.');
            return;
        }
    }

    const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const costoEnvio = calcularEnvio();
    const total = subtotal + costoEnvio;
    const resumen = carrito.map(item => 
        `${item.nombre} - ${item.cantidad} ${item.unidad} - $${(item.precio * item.cantidad).toLocaleString('es-CO')}`
    ).join('\n');
    const envioTexto = opcionEnvio === 'pickup' 
        ? 'Recoger en punto de acopio (Sin costo)'
        : `Domicilio a: ${direccionEnvio}\nDistancia: ${distanciaKm} km\nCosto de envío: $${costoEnvio.toLocaleString('es-CO')}`;

    const mensaje = `¡Pedido realizado!\n\nResumen del pedido:\n${resumen}\n\nSubtotal: $${subtotal.toLocaleString('es-CO')}\n${envioTexto}\n\nTotal: $${total.toLocaleString('es-CO')}\n\nNos pondremos en contacto contigo para coordinar la entrega.`;
    
    alert(mensaje);
    
    // Descontar stock
    carrito.forEach(item => {
        const producto = productos.find(p => p.id === item.id);
        if (producto) {
            producto.stock = Math.max(0, producto.stock - item.cantidad);
        }
    });

    // Limpiar carrito
    carrito = [];
    actualizarContadorCarrito();
    cerrarCarrito();
    cargarProductos();
    
    // Scroll a contacto
    scrollToSection('contacto');
}

// Enviar mensaje de contacto
function enviarMensaje() {
    const form = document.getElementById('contactForm');
    const formData = new FormData(form);
    
    // Simular envío
    alert('¡Mensaje enviado correctamente! Nos pondremos en contacto contigo pronto.');
    form.reset();
}

// Mostrar notificación
function mostrarNotificacion(mensaje) {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(90deg, #00e5ff, #9b6bff);
        color: #061026;
        padding: 14px 18px;
        border-radius: 12px;
        z-index: 3000;
        border: 1px solid rgba(114,137,218,0.35);
        box-shadow: 0 10px 30px rgba(0,229,255,0.25), 0 0 24px rgba(155,107,255,0.25);
        transform: translateX(100%);
        transition: transform 0.3s ease, opacity 0.3s ease;
        font-weight: 700;
        opacity: 0.95;
    `;
    notificacion.textContent = mensaje;
    
    document.body.appendChild(notificacion);
    
    // Animar entrada
    setTimeout(() => {
        notificacion.style.transform = 'translateX(0)';
    }, 100);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notificacion.style.transform = 'translateX(100%)';
        notificacion.style.opacity = '0.6';
        setTimeout(() => {
            document.body.removeChild(notificacion);
        }, 300);
    }, 3000);
}

// Scroll suave a sección
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Funciones globales para uso en HTML
window.cambiarCantidad = cambiarCantidad;
window.agregarAlCarrito = agregarAlCarrito;
window.cambiarCantidadCarrito = cambiarCantidadCarrito;
window.eliminarDelCarrito = eliminarDelCarrito;
window.checkout = checkout;
window.closeCart = cerrarCarrito;
window.scrollToSection = scrollToSection;
