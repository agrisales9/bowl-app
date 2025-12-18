import { Product, RawMaterial, AdminConfig } from './types';

// Use the local file as requested
export const PLACEHOLDER_IMAGE = "https://placehold.co/400x400/E8D4B8/8B7355?text=Bowl+Regalos";

// --- INGREDIENTES PARA "ARMA TU BOWL" ---
export const RAW_MATERIALS: RawMaterial[] = [
    // Bases
    { id: 'base1', name: 'Caja de Madera con Tapa', category: 'Empaque', price: 15000 },
    { id: 'base2', name: 'Caja de Cartón Kraft', category: 'Empaque', price: 5000 },
    { id: 'base3', name: 'Bandeja de Desayuno', category: 'Empaque', price: 18000 },
    // Bebidas
    { id: 'bev1', name: 'Vino Tinto 750ml', category: 'Bebidas', price: 35000 },
    { id: 'bev2', name: 'Mini Champaña JP Chenet', category: 'Bebidas', price: 22000 },
    { id: 'bev3', name: 'Cerveza Artesanal', category: 'Bebidas', price: 12000 },
    { id: 'bev4', name: 'Café de Origen 250g', category: 'Bebidas', price: 25000 },
    // Comestibles
    { id: 'food1', name: 'Galletas de Mantequilla (Paquete)', category: 'Comestibles', price: 12000 },
    { id: 'food2', name: 'Chocolates Ferrero x3', category: 'Comestibles', price: 8000 },
    { id: 'food3', name: 'Mix Frutos Secos', category: 'Comestibles', price: 10000 },
    { id: 'food4', name: 'Antipasto', category: 'Comestibles', price: 15000 },
    // Accesorios / Regalos
    { id: 'acc1', name: 'Mug Personalizado', category: 'Accesorios', price: 20000 },
    { id: 'acc2', name: 'Vela Aromática', category: 'Accesorios', price: 18000 },
    { id: 'acc3', name: 'Planta Suculenta', category: 'Accesorios', price: 12000 },
    { id: 'acc4', name: 'Termo Digital', category: 'Accesorios', price: 30000 },
    { id: 'acc5', name: 'Lapicero de Lujo', category: 'Accesorios', price: 15000 },
    // Decoración
    { id: 'dec1', name: 'Moño y Tarjeta', category: 'Decoración', price: 3000 },
    { id: 'dec2', name: 'Luces LED (Hadas)', category: 'Decoración', price: 8000 },
];

export const PRODUCTS: Product[] = [
    // --- PRODUCTO ESPECIAL: ARMA TU BOWL ---
    { 
        id: 999, // ID especial
        name: "✨ Arma tu Bowl", 
        category: "Personalizado", 
        price: 0, // El precio varía
        includes: "Selecciona tus productos favoritos y crea un regalo único.", 
        minOrder: 1,
        image: "https://placehold.co/400x400/8B7355/FFFFFF?text=ARMA+TU+BOWL",
        isCustomBuilder: true // Flag importante
    },
    // --- PRODUCTOS NORMALES ---
    { 
        id: 1, 
        name: "Ritual Año Viejo", 
        // EJEMPLO: Descomenta la linea de abajo y pon tu link
        // image: "https://ejemplo.com/foto1.jpg", 
        category: "Rituales", 
        price: 60000, 
        includes: "Muñeco navideño, Lista de deseos, Mini champaña JP Chenet, Caja de cartón, Tarjeta, Moño", 
        minOrder: 1 
    },
    { id: 2, name: "Bowl Navidad", category: "Navidad", price: 72000, includes: "Mini champaña JP Chenet, Galletas de mantequilla, Chocolates Ferrero, Mini bolita personalizada, Bandeja de madera, Tarjeta, Moño", minOrder: 1 },
    { id: 3, name: "Bowl Florecer", category: "Flores", price: 58000, includes: "Mug premium personalizado, Bouquet de flores secas, Galletas de mantequilla en bolsita de yute, Caja de cartón, Tarjeta, Moño", minOrder: 1 },
    { id: 4, name: "Bowl Luz", category: "Flores", price: 55000, includes: "Mug premium personalizado, Bouquet de flores secas, Vela aromática mediana, Caja de cartón, Tarjeta, Moño", minOrder: 1 },
    { id: 5, name: "Bowl Café y Prensa", category: "Café", price: 78000, includes: "Café de origen, Prensa francesa, Galletas de mantequilla, Bandeja de madera, Tarjeta, Moño", minOrder: 1 },
    { id: 6, name: "Bowl Café #1", category: "Café", price: 78000, includes: "Café de origen, Termo digital personalizado, Galletas de mantequilla, Caja de cartón, Tarjeta, Moño", minOrder: 1 },
    { id: 7, name: "Bowl Café #2", category: "Café", price: 65000, includes: "Café de origen, Mug personalizado, Galletas de mantequilla, Caja de cartón, Tarjeta, Moño", minOrder: 1 },
    { id: 8, name: "Bowl Colombia", category: "Café", price: 80000, includes: "Café de origen, Mug premium personalizado, Galletas de mantequilla, Caja de madera, Tarjeta, Moño", minOrder: 1 },
    { id: 9, name: "Bowl Vida", category: "Plantas", price: 72000, includes: "Mug premium personalizado, Vela aromática mediana, Suculenta, Galletas de mantequilla, Caja de cartón, Tarjeta, Moño", minOrder: 1 },
    { id: 10, name: "Bowl Cervecero", category: "Bebidas", price: 50000, includes: "Vaso cervecero, Cerveza artesanal, Mix de frutos secos en bolsa ecológica, Caja de cartón, Tarjeta, Moño", minOrder: 1 },
    { id: 11, name: "Vino Clásico", category: "Vinos", price: 55000, includes: "Vino tinto tempranillo español 750 ml, Caja de madera, Tarjeta, Moño", minOrder: 1 },
    { id: 12, name: "Bowl Clásico #1", category: "Vinos", price: 105000, includes: "Vino tinto tempranillo español 750 ml, Queso Holandés, Tostadas, Antipasto, Caja de madera, Tarjeta, Moño", minOrder: 1 },
    { id: 13, name: "Bowl Clásico #2", category: "Vinos", price: 78000, includes: "Botella de vino tinto o blanco 750 ml, Dos copas de cristal, Caja de madera, Tarjeta, Moño", minOrder: 1 },
    { id: 14, name: "Bowl Navideño", category: "Vinos", price: 83000, includes: "Botella de vino o blanco 750 ml, Mix de frutos secos en bolsa ecológica, Chocolates Ferrero, Caja de madera, Tarjeta, Moño", minOrder: 1 },
    { id: 15, name: "Termo Digital", category: "Reconocimiento", price: 35000, includes: "Termo digital personalizado con nombre o logo, Empaque en papel celofán, Tarjeta, Moño", minOrder: 6 },
    { id: 16, name: "Mug + Flores", category: "Flores", price: 37000, includes: "Mug premium personalizado, Cuchara mini, Bouquet de flores, Caja de cartón, Tarjeta, Moño", minOrder: 1 },
    { id: 17, name: "Mug Navideño", category: "Mugs", price: 30000, includes: "Mug navideño personalizado, Caja de cartón, Tarjeta, Moño", minOrder: 6 },
    { id: 18, name: "Mug + Galletas", category: "Mugs", price: 35000, includes: "Mug navideño personalizado, Galletas de mantequilla, Caja de cartón, Tarjeta, Moño", minOrder: 6 },
    { id: 19, name: "Vela Aromática", category: "Velas", price: 30000, includes: "Vela aromática artesanal mediana, Caja de cartón, Tarjeta, Moño", minOrder: 6 },
    { id: 20, name: "Mini Bowl Dulce", category: "Mini", price: 45000, includes: "Mug navideño personalizado mini, Mini jar de galletas de mantequilla, Sticker, Caja de cartón, Moño", minOrder: 1 },
    { id: 21, name: "Lapicero #1", category: "Papelería", price: 25000, includes: "Lapicero personalizado con nombre o logo, Empaque en bolsa de celofán, Tarjeta, Moño", minOrder: 6 },
    { id: 22, name: "Lapicero #2", category: "Papelería", price: 25000, includes: "Lapicero personalizado con nombre o logo, Empaque en bolsa de celofán, Tarjeta, Moño", minOrder: 6 },
    { id: 23, name: "Llavero Tipo Cuero", category: "Accesorios", price: 20000, includes: "Llavero tipo cuero personalizado, Empaque en bolsa celofán, Tarjeta, Moño", minOrder: 6 },
    { id: 24, name: "Mini Ritual Navideño", category: "Rituales", price: 7000, includes: "Mini velita para ritual de buena suerte, Tarjeta navideña, Empaque en bolsa de celofán, Moño", minOrder: 1 },
    { id: 25, name: "Reno para el Árbol", category: "Adornos", price: 12000, includes: "Adorno de reno para el árbol personalizado, Empaque en bolsa de celofán, Tarjeta navideña, Moño", minOrder: 6 },
    { id: 26, name: "Bolas para el Árbol", category: "Adornos", price: 10000, includes: "Bolita para el árbol personalizada con nombre o logo, Empaque en bolsa de celofán, Tarjeta, Moño", minOrder: 6 },
    { id: 27, name: "Jar de Galletas", category: "Dulces", price: 18000, includes: "Jar mini de galletas de mantequilla, Frasco de vidrio, Sticker personalizado, Tarjeta, Moño", minOrder: 1 },
    { id: 28, name: "Jar de Galletas Max", category: "Dulces", price: 30000, includes: "Jar maxi de galletas de mantequilla, Frasco de vidrio, Sticker personalizado, Tarjeta, Moño", minOrder: 1 }
];

export const TAX_RATE = 0.19;

// Default configuration with local logo path
export const DEFAULT_CONFIG: AdminConfig = {
    ownerEmail: 'contacto@bowlregalos.com',
    ownerWhatsapp: '+573001234567',
    companyName: 'Bowl Regalos',
    logoUrl: 'logo-bowl.jpg', // Local path to the file you added
    passwordHash: '1234' 
};