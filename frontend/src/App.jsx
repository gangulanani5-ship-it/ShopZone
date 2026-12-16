import {useEffect, useState} from "react";
import "./App.css";
import VerifyEmail from "./VerifyEmail";

const API_URL = "http://localhost:8081/api/products";
const ORDER_API_URL = "http://localhost:8081/api/orders";
const DASHBOARD_API_URL = "http://localhost:8081/api/admin/dashboard";

function getAuthHeaders() {
    const token = localStorage.getItem("authToken");

    return {
        "Content-Type": "application/json",
        ...(token && {
            Authorization: `Bearer ${token}`,
        }),
    };
}


async function loadCustomerProfile() {
    setProfileLoading(true);
    setProfileError("");
    setProfileMessage("");

    try {
        const response = await fetch(
            "http://localhost:8081/api/customers/profile",
            {
                method: "GET",
                headers: getAuthHeaders(),
            }
        );

        if (handleUnauthorized(response)) {
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to load customer profile"
            );
        }

        setProfileForm({
            fullName: data.fullName || "",
            email: data.email || "",
            phone: data.phone || "",
        });

    } catch (error) {
        setProfileError(error.message);
    } finally {
        setProfileLoading(false);
    }
}


function handleUnauthorized(response) {
    if (response.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("loggedInCustomer");

        window.location.reload();

        return true;
    }

    return false;
}


function App() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [form, setForm] = useState({
        name: "",
        description: "",
        price: "",
        quantity: "",
    });
    const [editingId, setEditingId] = useState(null);

    const [editForm, setEditForm] = useState({
        name: "",
        description: "",
        price: "",
        quantity: "",
    });

    const [searchName, setSearchName] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [page, setPage] = useState(0);
    const [pageSize] = useState(5);

    const [sortBy, setSortBy] = useState("id");
    const [direction, setDirection] = useState("asc");

    const [totalPages, setTotalPages] = useState(0)

    const [cart, setCart] = useState([]);

    const cartTotal = cart.reduce(
        (total, item) =>
            total + item.price * item.cartQuantity,
        0
    );

    const totalCartItems = cart.reduce(
        (total, item) => total + item.cartQuantity,
        0
    );

    const deliveryCharge = cart.length > 0 ? 50 : 0;

    const finalTotal = cartTotal + deliveryCharge;

    const [customer, setCustomer] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
    });

    const [orderPlaced, setOrderPlaced] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);

    const [orderError, setOrderError] = useState("");
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [ordersError, setOrdersError] = useState("");
    const [showOrderHistory, setShowOrderHistory] = useState(false);

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [dashboardData, setDashboardData] = useState(null);
    const [dashboardLoading, setDashboardLoading] = useState(false);
    const [dashboardError, setDashboardError] = useState("");

    const [showDashboard, setShowDashboard] = useState(false);

    // Customer Authentication
    const [authMode, setAuthMode] = useState("login");
    const [showAuth, setShowAuth] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState(
        () => !!localStorage.getItem("authToken")
    );

    const [authToken, setAuthToken] = useState(
        () => localStorage.getItem("authToken") || ""
    );

    const [loggedInCustomer, setLoggedInCustomer] = useState(() => {
        const savedCustomer = localStorage.getItem("loggedInCustomer");

        return savedCustomer ? JSON.parse(savedCustomer) : null;
    });

    const [showAccount, setShowAccount] = useState(false);

    const [profileForm, setProfileForm] = useState({
        fullName: "",
        email: "",
        phone: ""
    });

    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState("");
    const [profileMessage, setProfileMessage] = useState("");
    const [isEditingProfile, setIsEditingProfile] = useState(false);

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");

    const [authMessage, setAuthMessage] = useState("");
    const [authError, setAuthError] = useState("");

    // Forgot Password / Reset Password

    const [resetPasswordForm, setResetPasswordForm] = useState({
        newPassword: "",
        confirmPassword: ""
    });

    const [resetPasswordLoading, setResetPasswordLoading] = useState(false);
    const [resetPasswordError, setResetPasswordError] = useState("");
    const [resetPasswordMessage, setResetPasswordMessage] = useState("");

    const resetToken = new URLSearchParams(
        window.location.search
    ).get("token");

    const isResetPasswordPage =
        window.location.pathname === "/reset-password";

    const isVerifyEmailPage =
        window.location.pathname === "/verify-email";

    const [authForm, setAuthForm] = useState({
        fullName: "",
        email: "",
        password: "",
        phone: ""
    });

    const [stockInputs, setStockInputs] = useState({});
    async function handleUpdateProfile() {
        setProfileLoading(true);
        setProfileError("");
        setProfileMessage("");

        try {
            const response = await fetch(
                "http://localhost:8081/api/customers/profile",
                {
                    method: "PUT",
                    headers: getAuthHeaders(),
                    body: JSON.stringify({
                        fullName: profileForm.fullName,
                        phone: profileForm.phone
                    })
                }
            );

            if (handleUnauthorized(response)) {
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update profile"
                );
            }

            setProfileForm({
                fullName: data.fullName,
                email: data.email,
                phone: data.phone
            });

            const updatedCustomer = {
                ...loggedInCustomer,
                fullName: data.fullName,
                email: data.email,
                phone: data.phone
            };

            setLoggedInCustomer(updatedCustomer);

            localStorage.setItem(
                "loggedInCustomer",
                JSON.stringify(updatedCustomer)
            );

            setIsEditingProfile(false);
            setProfileMessage("Profile updated successfully!");

        } catch (error) {
            setProfileError(error.message);
        } finally {
            setProfileLoading(false);
        }
    }

    async function handleChangePassword(event) {
        event.preventDefault();

        setPasswordLoading(true);
        setPasswordError("");
        setPasswordMessage("");

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("New passwords do not match.");
            setPasswordLoading(false);
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:8081/api/customers/change-password",
                {
                    method: "PUT",
                    headers: getAuthHeaders(),
                    body: JSON.stringify(passwordForm)
                }
            );

            if (handleUnauthorized(response)) {
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to change password"
                );
            }

            setPasswordMessage(data.message);

            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (error) {
            setPasswordError(error.message);
        } finally {
            setPasswordLoading(false);
        }
    }

    async function loadProductsPage(
        pageNumber = 0,
        field = sortBy,
        order = direction,
        search = searchName,
        min = minPrice,
        max = maxPrice
    ) {
        setError("");
        setLoading(true);

        if (
            (min.trim() !== "" &&
                (!Number.isFinite(Number(min)) || Number(min) < 0)) ||
            (max.trim() !== "" &&
                (!Number.isFinite(Number(max)) || Number(max) < 0)) ||
            (min.trim() !== "" &&
                max.trim() !== "" &&
                Number(min) > Number(max))
        ) {
            setError("Please enter a valid price range.");
            setLoading(false);
            return;
        }

        try {
            const params = new URLSearchParams({
                page: String(pageNumber),
                size: String(pageSize),
                sortBy: field,
                direction: order,
            });

            if (search.trim() !== "") {
                params.set("name", search.trim());
            }

            if (min.trim() !== "") {
                params.set("minPrice", min);
            }

            if (max.trim() !== "") {
                params.set("maxPrice", max);
            }

            const response = await fetch(
                `${API_URL}/browse?${params.toString()}`
            );

            if (!response.ok) {
                throw new Error("Failed to load products");
            }

            const result = await response.json();

            setProducts(result.content);
            setPage(result.number);
            setTotalPages(result.totalPages);
        } catch (err) {
            setError(err.message || "Unable to load products");
        } finally {
            setLoading(false);
        }
    }

    async function loadProducts() {
        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to load products");
            }

            const data = await response.json();
            setProducts(data);
            setError("");
        } catch (err) {
            setError(err.message || "Could not connect to backend");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProductsPage(0);
    }, []);

    async function loadOrders() {
        setOrdersLoading(true);
        setOrdersError("");

        try {
            const response = await fetch(ORDER_API_URL, {
                method: "GET",
                headers: getAuthHeaders(),
            });

            if (handleUnauthorized(response)) {
                return;
            }

            if (!response.ok) {
                throw new Error("Failed to load order history");
            }

            const data = await response.json();

            setOrders(data);
        } catch (error) {
            setOrdersError(error.message || "Unable to load orders");
        } finally {
            setOrdersLoading(false);
        }
    }

    async function loadDashboard() {
        setDashboardLoading(true);
        setDashboardError("");

        try {
            const response = await fetch(DASHBOARD_API_URL, {
                method: "GET",
                headers: getAuthHeaders(),
            });

            if (!response.ok) {
                throw new Error("Failed to load dashboard data");
            }

            const data = await response.json();

            setDashboardData(data);

        } catch (error) {
            setDashboardError(error.message);
        } finally {
            setDashboardLoading(false);
        }
    }

    async function handleViewOrderDetails(orderId) {
        console.log("Clicked order ID:", orderId);

        setDetailsLoading(true);
        setSelectedOrder(null);

        try {
            const response = await fetch(`${ORDER_API_URL}/${orderId}`, {
                method: "GET",
                headers: getAuthHeaders(),
            });

            console.log("Response status:", response.status);

            const responseText = await response.text();
            console.log("Response body:", responseText);

            if (!response.ok) {
                throw new Error("Unable to load order details");
            }

            const data = JSON.parse(responseText);
            setSelectedOrder(data);

        } catch (error) {
            console.error("Order details error:", error);
            alert(error.message);
        } finally {
            setDetailsLoading(false);
        }
    }

    async function handleUpdateOrderStatus(orderId, newStatus) {
        try {
            const response = await fetch(
                `${ORDER_API_URL}/${orderId}/status`,
                {
                    method: "PUT",
                    headers: getAuthHeaders(),
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update order status");
            }

            const updatedOrder = await response.json();

            setSelectedOrder(updatedOrder);

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order.id === orderId ? updatedOrder : order
                )
            );

            alert("Order status updated successfully!");

        } catch (error) {
            console.error("Status update error:", error);
            alert(error.message);
        }
    }

    function handleChange(event) {
        const {name, value} = event.target;

        setForm((previousForm) => ({
            ...previousForm,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage("");
        setError("");

        const product = {
            name: form.name.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            quantity: Number(form.quantity),
        };

        if (
            !product.name ||
            form.price.trim() === "" ||
            form.quantity.trim() === "" ||
            !Number.isFinite(product.price) ||
            !Number.isInteger(product.quantity) ||
            product.price <= 0 ||
            product.quantity < 0
        ) {
            setError("Enter a name, a price greater than zero, and a non-negative whole quantity.");
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify(product),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                const details = errorData?.errors
                    ? Object.values(errorData.errors).join(", ")
                    : errorData?.message;

                throw new Error(details || "Failed to add product");
            }

            setForm({
                name: "",
                description: "",
                price: "",
                quantity: "",
            });

            setMessage("Product added successfully!");
            await loadProductsPage(0);
        } catch (err) {
            setError(err.message || "Could not add product");
        }
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setMessage("");

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                header: getAuthHeaders(),
            });

            if (!response.ok) {
                throw new Error("Failed to delete product");
            }

            setMessage("Product deleted successfully!");
            await loadProducts();
        } catch (err) {
            setError(err.message || "Could not delete product");
        }
    }

    function handleEdit(product) {
        setEditingId(product.id);

        setEditForm({
            name: product.name,
            description: product.description || "",
            price: String(product.price),
            quantity: String(product.quantity),
        });

        setError("");
        setMessage("");
    }

    function handleEditChange(event) {
        const {name, value} = event.target;

        setEditForm((previousForm) => ({
            ...previousForm,
            [name]: value,
        }));
    }

    async function handleUpdate(event) {
        event.preventDefault();

        setError("");
        setMessage("");

        const updatedProduct = {
            name: editForm.name.trim(),
            description: editForm.description.trim(),
            price: Number(editForm.price),
            quantity: Number(editForm.quantity),
        };

        if (
            !updatedProduct.name ||
            editForm.price.trim() === "" ||
            editForm.quantity.trim() === "" ||
            !Number.isFinite(updatedProduct.price) ||
            !Number.isInteger(updatedProduct.quantity) ||
            updatedProduct.price <= 0 ||
            updatedProduct.quantity < 0
        ) {
            setError(
                "Enter a product name, a price greater than zero, and a non-negative whole quantity."
            );
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${editingId}`, {
                method: "PUT",
                headers: getAuthHeaders(),
                body: JSON.stringify(updatedProduct),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                const details = errorData?.errors
                    ? Object.values(errorData.errors).join(", ")
                    : errorData?.message;

                throw new Error(details || "Failed to update product");
            }

            setEditingId(null);

            setEditForm({
                name: "",
                description: "",
                price: "",
                quantity: "",
            });

            setMessage("Product updated successfully!");

            await loadProducts();
        } catch (err) {
            setError(err.message || "Could not update product");
        }
    }

    async function handleSearch(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/search?name=${encodeURIComponent(searchName.trim())}`
            );

            if (!response.ok) {
                throw new Error("Failed to search products");
            }

            const data = await response.json();
            setProducts(data);
        } catch (err) {
            setError(err.message || "Could not search products");
        } finally {
            setLoading(false);
        }
    }

    async function handlePriceFilter(event) {
        event.preventDefault();
        setError("");
        setMessage("");

        if (
            minPrice.trim() === "" ||
            maxPrice.trim() === "" ||
            !Number.isFinite(Number(minPrice)) ||
            !Number.isFinite(Number(maxPrice)) ||
            Number(minPrice) < 0 ||
            Number(maxPrice) < Number(minPrice)
        ) {
            setError("Enter a valid minimum and maximum price.");
            return;
        }

        setLoading(true);

        try {
            const params = new URLSearchParams({
                min: minPrice,
                max: maxPrice,
            });

            const response = await fetch(`${API_URL}/price?${params}`);

            if (!response.ok) {
                throw new Error("Failed to filter products");
            }

            const data = await response.json();
            setProducts(data);
        } catch (err) {
            setError(err.message || "Could not filter products");
        } finally {
            setLoading(false);
        }
    }

    function handleAddToCart(product) {
        const existingProduct = cart.find(
            (item) => item.id === product.id
        );

        if (
            existingProduct &&
            existingProduct.cartQuantity >= product.quantity
        ) {
            alert("No more stock available!");
            return;
        }

        if (!existingProduct && product.quantity <= 0) {
            alert("Product is out of stock!");
            return;
        }

        setCart((previousCart) => {
            const existing = previousCart.find(
                (item) => item.id === product.id
            );

            if (existing) {
                return previousCart.map((item) =>
                    item.id === product.id
                        ? {...item, cartQuantity: item.cartQuantity + 1}
                        : item
                );
            }

            return [...previousCart, {...product, cartQuantity: 1}];
        });
    }

    function handleIncreaseQuantity(productId) {
        const cartItem = cart.find(
            (item) => item.id === productId
        );

        if (!cartItem) return;

        if (cartItem.cartQuantity >= cartItem.quantity) {
            alert("No more stock available!");
            return;
        }

        setCart((previousCart) =>
            previousCart.map((item) =>
                item.id === productId
                    ? {
                        ...item,
                        cartQuantity: item.cartQuantity + 1,
                    }
                    : item
            )
        );
    }

    function handleDecreaseQuantity(productId) {
        setCart((previousCart) =>
            previousCart
                .map((item) =>
                    item.id === productId
                        ? {
                            ...item,
                            cartQuantity: item.cartQuantity - 1,
                        }
                        : item
                )
                .filter((item) => item.cartQuantity > 0)
        );
    }


    function handleRemoveFromCart(productId) {
        setCart((previousCart) =>
            previousCart.filter(
                (item) => item.id !== productId
            )
        );
    }

    function handleCustomerChange(event) {
        const {name, value} = event.target;

        setCustomer((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function handleAuthChange(event) {
        const {name, value} = event.target;

        setAuthForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleAuthSubmit(event) {
        event.preventDefault();

        setAuthError("");
        setAuthMessage("");

        const endpoint = authMode === "register"
            ? "register"
            : "login";

        const requestBody = authMode === "register"
            ? authForm
            : {
                email: authForm.email,
                password: authForm.password
            };

        try {
            const response = await fetch(
                `http://localhost:8081/api/customers/${endpoint}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Authentication failed");
            }

            setAuthMessage(data.message);

            if (authMode === "login") {
                const customerData = {
                    id: data.id,
                    fullName: data.fullName,
                    email: data.email,
                    phone: data.phone,
                    role: data.role
                };

                setIsLoggedIn(true);
                setAuthToken(data.token);
                setLoggedInCustomer(customerData);

                localStorage.setItem("authToken", data.token);
                localStorage.setItem(
                    "loggedInCustomer",
                    JSON.stringify(customerData)
                );

                setAuthToken(data.token);
                localStorage.setItem("authToken", data.token);

                setShowAuth(false);
            }

            setAuthForm({
                fullName: "",
                email: "",
                password: "",
                phone: ""
            });

        } catch (error) {
            setAuthError(error.message);
        }
    }

    async function handleResetPassword(event) {
        event.preventDefault();

        setResetPasswordError("");
        setResetPasswordMessage("");

        if (!resetToken) {
            setResetPasswordError("Invalid password reset link.");
            return;
        }

        if (
            resetPasswordForm.newPassword !==
            resetPasswordForm.confirmPassword
        ) {
            setResetPasswordError("Passwords do not match.");
            return;
        }

        setResetPasswordLoading(true);

        try {
            const response = await fetch(
                //"http://localhost:8081/api/customers/reset-password",
                "http://10.182.128.124:8081/api/customers/reset-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        token: resetToken,
                        newPassword: resetPasswordForm.newPassword,
                        confirmPassword: resetPasswordForm.confirmPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Password reset failed."
                );
            }

            setResetPasswordMessage(data.message);

            setResetPasswordForm({
                newPassword: "",
                confirmPassword: ""
            });

        } catch (error) {
            setResetPasswordError(error.message);
        } finally {
            setResetPasswordLoading(false);
        }
    }

    function handleLogout() {
        // Clear authentication state
        setIsLoggedIn(false);
        setLoggedInCustomer(null);
        setShowAccount(false);
        setShowAuth(false);
        setAuthToken("");

        // Clear Local Storage
        localStorage.removeItem("authToken");
        localStorage.removeItem("loggedInCustomer");

        // Show logout message
        setAuthMessage("You have logged out successfully.");
    }


    async function handlePlaceOrder(event) {
        event.preventDefault();

        if (cart.length === 0) {
            setOrderError("Your shopping cart is empty!");
            return;
        }

        setOrderError("");
        setIsPlacingOrder(true);

        const orderRequest = {
            fullName: customer.fullName,
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,
            pincode: customer.pincode,

            items: cart.map(item => ({
                productId: item.id,
                quantity: item.cartQuantity
            }))
        };

        try {
            const response = await fetch(ORDER_API_URL, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify(orderRequest),
            });

            const responseData = await response.json();

            if (!response.ok) {
                throw new Error(
                    responseData.message || "Unable to place order."
                );
            }

            // Use the order returned by Spring Boot.
            setPlacedOrder(responseData);
            setOrderPlaced(true);

            // Clear cart only after successful backend response.
            setCart([]);

        } catch (error) {
            console.error("Order error:", error);
            setOrderError(
                error.message || "Something went wrong. Please try again."
            );
        } finally {
            setIsPlacingOrder(false);
        }
    }

    async function handleUpdateStock(productId) {
        const quantity = Number(stockInputs[productId]);

        if (
            stockInputs[productId] === undefined ||
            stockInputs[productId].trim() === "" ||
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {
            alert("Please enter a valid stock quantity.");
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:8081/api/products/${productId}/stock`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({quantity})
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update stock.");
            }

            const updatedProduct = await response.json();

            setProducts((prevProducts) =>
                prevProducts.map((product) =>
                    product.id === productId
                        ? updatedProduct
                        : product
                )
            );

            alert("Stock updated successfully!");

        } catch (error) {
            alert(error.message);
        }
    }


    function getStockStatus(quantity) {
        if (quantity === 0) {
            return "Out of Stock";
        }

        if (quantity <= 5) {
            return "Low Stock";
        }

        return "In Stock";
    }

    if (isVerifyEmailPage) {
        return <VerifyEmail />;
    }

    if (isResetPasswordPage) {
        return (
            <div className="app">
                <section className="auth-section">
                    <h2>Reset Your Password</h2>

                    <form onSubmit={handleResetPassword}>
                        <input
                            type="password"
                            placeholder="New Password"
                            value={resetPasswordForm.newPassword}
                            onChange={(e) =>
                                setResetPasswordForm({
                                    ...resetPasswordForm,
                                    newPassword: e.target.value
                                })
                            }
                            minLength={8}
                            required
                        />

                        <input
                            type="password"
                            placeholder="Confirm New Password"
                            value={resetPasswordForm.confirmPassword}
                            onChange={(e) =>
                                setResetPasswordForm({
                                    ...resetPasswordForm,
                                    confirmPassword: e.target.value
                                })
                            }
                            minLength={8}
                            required
                        />

                        {resetPasswordError && (
                            <p className="error-message">
                                {resetPasswordError}
                            </p>
                        )}

                        {resetPasswordMessage && (
                            <p className="success-message">
                                {resetPasswordMessage}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={resetPasswordLoading}
                        >
                            {resetPasswordLoading
                                ? "Resetting..."
                                : "Reset Password"}
                        </button>
                    </form>

                    {resetPasswordMessage && (
                        <button
                            type="button"
                            onClick={() => window.location.href = "/"}
                        >
                            Back to ShopZone
                        </button>
                    )}
                </section>
            </div>
        );
    }

    // Email Verification Page
    if (window.location.pathname === "/verify-email") {
        return <VerifyEmail />;
    }


    return (
        <div className="app">
            <header className="navbar">
                <div className="nav-container">
                    <h1 className="logo">ShopZone</h1>

                    <nav>
                        <a href="#home">Home</a>
                        <a href="#products">Products</a>
                        <a href="#add-product">Add Product</a>
                        <a href="#checkout">Checkout</a>

                        <button
                            type="button"
                            onClick={() => {
                                setShowOrderHistory(true);
                                setShowAccount(false);
                                setShowDashboard(false);
                                loadOrders();
                            }}
                        >
                            Order History
                        </button>

                        {isLoggedIn && (
                            <button
                                type="button"
                                onClick={() => {
                                    setShowAccount(true);
                                    setShowOrderHistory(false);
                                    setShowDashboard(false);
                                    setIsEditingProfile(false);
                                    loadCustomerProfile();
                                }}
                            >
                                My Profile
                            </button>
                        )}

                        {loggedInCustomer?.role === "ADMIN" && (
                            <button
                                type="button"
                                onClick={() => {
                                    setShowDashboard(true);
                                    setShowOrderHistory(false);
                                    loadDashboard();
                                }}
                            >
                                Admin Dashboard
                            </button>
                        )}

                        {isLoggedIn && loggedInCustomer ? (
                            <div className="account-info">
                                <button
                                    onClick={() => setShowAccount(!showAccount)}
                                >
                                    My Account
                                </button>

                                {showAccount && (
                                    <div className="account-dropdown">
                                        <h3>{loggedInCustomer.fullName}</h3>
                                        <p>{loggedInCustomer.email}</p>
                                        <p>{loggedInCustomer.phone}</p>
                                        <button onClick={handleLogout}>
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button onClick={() => {
                                setShowAuth(true);
                                setAuthMode("login");
                                setAuthMessage("");
                                setAuthError("");
                            }}>
                                Login / Register
                            </button>
                        )}

                    </nav>

                    <div className="cart-icon">
                        🛒 Cart ({cart.reduce(
                        (total, item) => total + item.cartQuantity,
                        0
                    )})
                    </div>
                </div>
            </header>

            {showAuth && (
                <section className="auth-section">
                    <h2>
                        {authMode === "login" ? "Customer Login" : "Create Account"}
                    </h2>

                    <form onSubmit={handleAuthSubmit}>

                        {authMode === "register" && (
                            <>
                                <input
                                    type="text"
                                    name="fullName"
                                    placeholder="Full Name"
                                    value={authForm.fullName}
                                    onChange={handleAuthChange}
                                    required
                                />

                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="Phone Number"
                                    value={authForm.phone}
                                    onChange={handleAuthChange}
                                    required
                                />
                            </>
                        )}

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={authForm.email}
                            onChange={handleAuthChange}
                            required
                        />

                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={authForm.password}
                            onChange={handleAuthChange}
                            required
                        />

                        <button type="submit">
                            {authMode === "login" ? "Login" : "Register"}
                        </button>
                    </form>

                    {authMessage && <p>{authMessage}</p>}
                    {authError && <p>{authError}</p>}

                    <p>
                        {authMode === "login"
                            ? "Don't have an account?"
                            : "Already have an account?"}

                        <button
                            type="button"
                            onClick={() => {
                                setAuthMode(authMode === "login" ? "register" : "login");
                                setAuthMessage("");
                                setAuthError("");
                            }}
                        >
                            {authMode === "login" ? "Register" : "Login"}
                        </button>
                    </p>

                    <button
                        type="button"
                        onClick={() => setShowAuth(false)}
                    >
                        Close
                    </button>
                </section>
            )}

            <main className="container">

                {showOrderHistory && (
                    <section className="order-history-section">
                        <h2>My Order History</h2>

                        <button
                            type="button"
                            onClick={() => setShowOrderHistory(false)}
                        >
                            Close
                        </button>

                        {ordersLoading && <p>Loading orders...</p>}

                        {ordersError && (
                            <p className="error-message">{ordersError}</p>
                        )}

                        {!ordersLoading && !ordersError && orders.length === 0 && (
                            <p>No previous orders found.</p>
                        )}

                        {!ordersLoading && orders.map((order) => (
                            <article className="order-history-card" key={order.id}>
                                <h3>Order #{order.id}</h3>

                                <p>
                                    <strong>Order Date:</strong>{" "}
                                    {order.orderDate
                                        ? new Date(order.orderDate).toLocaleString()
                                        : "Not available"}
                                </p>

                                <p>
                                    <strong>Total Amount:</strong>{" "}
                                    ₹{Number(order.totalAmount).toFixed(2)}
                                </p>

                                <p>Customer: {order.fullName}</p>
                                <p>Email: {order.email}</p>
                                <p>Status: {order.status}</p>

                                <h4>Ordered Products</h4>

                                {order.items?.map((item) => (
                                    <div key={item.id}>
                                        <p>{item.productName}</p>
                                        <p>Quantity: {item.quantity}</p>
                                        <p>Price: ₹{item.unitPrice}</p>
                                        <p>Item Total: ₹{item.lineTotal}</p>
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => handleViewOrderDetails(order.id)}
                                >
                                    View Details
                                </button>

                                {detailsLoading && <p>Loading order details...</p>}

                                {selectedOrder?.id === order.id && (
                                    <section className="order-details-panel">
                                        <h2>Order Details</h2>

                                        <p><strong>Order ID:</strong> {selectedOrder.id}</p>
                                        <p><strong>Customer:</strong> {selectedOrder.fullName}</p>
                                        <p><strong>Email:</strong> {selectedOrder.email}</p>
                                        <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                                        <p><strong>Address:</strong> {selectedOrder.address}</p>
                                        <p><strong>City:</strong> {selectedOrder.city}</p>
                                        <p><strong>PIN Code:</strong> {selectedOrder.pincode}</p>
                                        <p>
                                            <strong>Status:</strong>{" "}
                                            <span className={`status-badge ${selectedOrder.status.toLowerCase()}`}>
                          {selectedOrder.status}
                        </span>
                                        </p>
                                        <p><strong>Order Date:</strong> {selectedOrder.orderDate}</p>


                                        <div className="status-update">
                                            <label>Update Order Status:</label>

                                            <select
                                                value={selectedOrder.status}
                                                onChange={(event) =>
                                                    handleUpdateOrderStatus(
                                                        selectedOrder.id,
                                                        event.target.value
                                                    )
                                                }
                                            >
                                                <option value="PLACED">PLACED</option>
                                                <option value="SHIPPED">SHIPPED</option>
                                                <option value="DELIVERED">DELIVERED</option>
                                                <option value="CANCELLED">CANCELLED</option>
                                            </select>
                                        </div>

                                        <h3>Ordered Products</h3>

                                        {selectedOrder.items?.map((item) => (
                                            <div key={item.id}>
                                                <p>{item.productName}</p>
                                                <p>Quantity: {item.quantity}</p>
                                                <p>Unit Price: ₹{item.unitPrice}</p>
                                                <p>Item Total: ₹{item.lineTotal}</p>
                                            </div>
                                        ))}

                                        <hr/>

                                        <p>Subtotal: ₹{selectedOrder.subtotal}</p>
                                        <p>Delivery Charge: ₹{selectedOrder.deliveryCharge}</p>

                                        <h2>Final Total: ₹{selectedOrder.totalAmount}</h2>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedOrder(null)}
                                        >
                                            Close Details
                                        </button>
                                    </section>
                                )}

                            </article>
                        ))}

                    </section>
                )}

                {showAccount && (
                    <section className="profile-section">

                        <h2>My Profile</h2>

                        {profileLoading && <p>Loading profile...</p>}

                        {profileError && (
                            <p className="error-message">{profileError}</p>
                        )}

                        {profileMessage && (
                            <p className="success-message">{profileMessage}</p>
                        )}

                        {!profileLoading && (
                            <div className="profile-form">

                                <label>Full Name</label>
                                <input
                                    type="text"
                                    value={profileForm.fullName}
                                    onChange={(e) =>
                                        setProfileForm({
                                            ...profileForm,
                                            fullName: e.target.value
                                        })
                                    }
                                    disabled={!isEditingProfile}
                                />

                                <label>Email</label>
                                <input
                                    type="email"
                                    value={profileForm.email}
                                    disabled
                                />

                                <label>Phone Number</label>
                                <input
                                    type="text"
                                    value={profileForm.phone}
                                    onChange={(e) =>
                                        setProfileForm({
                                            ...profileForm,
                                            phone: e.target.value
                                        })
                                    }
                                    disabled={!isEditingProfile}
                                />

                                {!isEditingProfile ? (
                                    <button
                                        type="button"
                                        onClick={() => setIsEditingProfile(true)}
                                    >
                                        Edit Profile
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleUpdateProfile}
                                            disabled={profileLoading}
                                        >
                                            {profileLoading ? "Saving..." : "Save Changes"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsEditingProfile(false);
                                                loadCustomerProfile();
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </>
                                )}

                            </div>
                        )}

                        {/* CHANGE PASSWORD SECTION */}

                        <div className="change-password-section">

                            <h3>Change Password</h3>

                            {passwordError && (
                                <p className="error-message">{passwordError}</p>
                            )}

                            {passwordMessage && (
                                <p className="success-message">{passwordMessage}</p>
                            )}

                            <form
                                onSubmit={handleChangePassword}
                                className="password-form"
                            >

                                <label>Current Password</label>
                                <input
                                    type="password"
                                    placeholder="Enter current password"
                                    value={passwordForm.currentPassword}
                                    onChange={(e) =>
                                        setPasswordForm({
                                            ...passwordForm,
                                            currentPassword: e.target.value
                                        })
                                    }
                                    required
                                />

                                <label>New Password</label>
                                <input
                                    type="password"
                                    placeholder="Enter new password"
                                    value={passwordForm.newPassword}
                                    onChange={(e) =>
                                        setPasswordForm({
                                            ...passwordForm,
                                            newPassword: e.target.value
                                        })
                                    }
                                    minLength={8}
                                    required
                                />

                                <label>Confirm New Password</label>
                                <input
                                    type="password"
                                    placeholder="Confirm new password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) =>
                                        setPasswordForm({
                                            ...passwordForm,
                                            confirmPassword: e.target.value
                                        })
                                    }
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="submit"
                                    disabled={passwordLoading}
                                >
                                    {passwordLoading
                                        ? "Updating..."
                                        : "Update Password"}
                                </button>

                            </form>

                        </div>

                    </section>
                )}

                {/* Admin Dashboard */}
                {showDashboard && (
                    <section className="admin-dashboard">
                        <h2>Admin Dashboard</h2>

                        {dashboardLoading && <p>Loading dashboard...</p>}

                        {dashboardError && (
                            <p className="error-message">{dashboardError}</p>
                        )}

                        {dashboardData && (
                            <>
                                <div className="dashboard-cards">

                                    <div className="dashboard-card">
                                        <h3>Total Products</h3>
                                        <p>{dashboardData.totalProducts}</p>
                                    </div>

                                    <div className="dashboard-card">
                                        <h3>Total Orders</h3>
                                        <p>{dashboardData.totalOrders}</p>
                                    </div>

                                    <div className="dashboard-card">
                                        <h3>Total Revenue</h3>
                                        <p>₹{Number(dashboardData.totalRevenue).toFixed(2)}</p>
                                    </div>

                                    <div className="dashboard-card">
                                        <h3>Pending Orders</h3>
                                        <p>{dashboardData.pendingOrders}</p>
                                    </div>

                                </div>

                                <h3>Recent Orders</h3>

                                {dashboardData.recentOrders?.length === 0 ? (
                                    <p>No recent orders found.</p>
                                ) : (
                                    dashboardData.recentOrders?.map((order) => (
                                        <div className="dashboard-order-card" key={order.id}>
                                            <h4>Order #{order.id}</h4>
                                            <p>Customer: {order.fullName}</p>
                                            <p>
                                                Amount: ₹
                                                {Number(order.totalAmount).toFixed(2)}
                                            </p>
                                            <p>Status: {order.status}</p>
                                        </div>
                                    ))
                                )}

                                {/* Product Inventory */}

                                <h3>Product Inventory</h3>

                                <section className="inventory-list">
                                    {products.map((product) => (
                                        <div className="inventory-card" key={product.id}>
                                            <h4>{product.name}</h4>
                                            <p>Price: ₹{product.price}</p>
                                            <p>Available Quantity: {product.quantity}</p>

                                            <p>
                                                Stock Status:{" "}
                                                <span className={`stock-status ${getStockStatus(product.quantity)
                                                    .toLowerCase()
                                                    .replaceAll(" ", "-")}`}>
                                                {getStockStatus(product.quantity)}
                                            </span>

                                                <div className="stock-update">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        placeholder="Enter new quantity"
                                                        value={stockInputs[product.id] ?? ""}
                                                        onChange={(e) =>
                                                            setStockInputs((prev) => ({
                                                                ...prev,
                                                                [product.id]: e.target.value
                                                            }))
                                                        }
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => handleUpdateStock(product.id)}
                                                    >
                                                        Update Stock
                                                    </button>
                                                </div>

                                            </p>
                                        </div>
                                    ))}
                                </section>
                            </>
                        )}
                    </section>
                )}
                <section className="cart-section" id="cart">
                    <h2>My Shopping Cart</h2>

                    {cart.length === 0 ? (
                        <p className="empty-cart">
                            Your shopping cart is empty.
                        </p>
                    ) : (
                        <>
                            <div className="cart-items">
                                {cart.map((item) => (
                                    <article className="cart-item" key={item.id}>
                                        <div className="cart-item-details">
                                            <h3>{item.name}</h3>

                                            <p>Price: ₹{item.price}</p>

                                            <p>
                                                Quantity: {item.cartQuantity}
                                            </p>

                                            <p>
                                                Item Total: ₹
                                                {(item.price * item.cartQuantity).toFixed(2)}
                                            </p>
                                        </div>

                                        <div className="quantity-controls">
                                            <button
                                                type="button"
                                                onClick={() => handleDecreaseQuantity(item.id)}
                                            >
                                                −
                                            </button>

                                            <span>{item.cartQuantity}</span>

                                            <button
                                                type="button"
                                                disabled={item.cartQuantity >= item.quantity}
                                                onClick={() => handleIncreaseQuantity(item.id)}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            className="remove-cart-button"
                                            onClick={() => handleRemoveFromCart(item.id)}
                                        >
                                            Remove
                                        </button>
                                    </article>
                                ))}
                            </div>

                            <div className="cart-summary">
                                <h3>Order Summary</h3>

                                <p>
                                    Total Items: {totalCartItems}
                                </p>

                                <h2>
                                    Subtotal: ₹{cartTotal.toFixed(2)}
                                </h2>
                            </div>
                        </>
                    )}
                </section>

                <section className="checkout-section" id="checkout">

                    <h2>Checkout</h2>

                    {orderPlaced && placedOrder && (
                        <div className="order-success">
                            <h2>Order Placed Successfully!</h2>

                            <p>Order ID: {placedOrder.id}</p>

                            <p>Customer: {placedOrder.fullName}</p>

                            <p>Email: {placedOrder.email}</p>

                            <p>Status: {placedOrder.status}</p>

                            <p>Order Date: {placedOrder.orderDate}</p>

                            <h3>Ordered Products</h3>

                            {placedOrder.items.map(item => (
                                <div key={item.id}>
                                    <p>{item.productName}</p>
                                    <p>Quantity: {item.quantity}</p>
                                    <p>Price: ₹{item.unitPrice}</p>
                                    <p>Item Total: ₹{item.lineTotal}</p>
                                </div>
                            ))}

                            <h3>Subtotal: ₹{placedOrder.subtotal}</h3>

                            <h3>
                                Delivery: ₹{placedOrder.deliveryCharge}
                            </h3>

                            <h2>Total: ₹{placedOrder.totalAmount}</h2>
                        </div>
                    )}


                    <form
                        className="checkout-form"
                        onSubmit={handlePlaceOrder}
                    >

                        <h3>Delivery Information</h3>

                        <label>
                            Full Name
                            <input
                                type="text"
                                name="fullName"
                                value={customer.fullName}
                                onChange={handleCustomerChange}
                                required
                            />
                        </label>

                        <label>
                            Email
                            <input
                                type="email"
                                name="email"
                                value={customer.email}
                                onChange={handleCustomerChange}
                                required
                            />
                        </label>

                        <label>
                            Phone Number
                            <input
                                type="tel"
                                name="phone"
                                value={customer.phone}
                                onChange={handleCustomerChange}
                                pattern="[0-9]{10}"
                                maxLength="10"
                                required
                            />
                        </label>

                        <label>
                            Delivery Address
                            <textarea
                                name="address"
                                value={customer.address}
                                onChange={handleCustomerChange}
                                required
                            />
                        </label>

                        <label>
                            City
                            <input
                                type="text"
                                name="city"
                                value={customer.city}
                                onChange={handleCustomerChange}
                                required
                            />
                        </label>

                        <label>
                            PIN Code
                            <input
                                type="text"
                                name="pincode"
                                value={customer.pincode}
                                onChange={handleCustomerChange}
                                pattern="[0-9]{6}"
                                maxLength="6"
                                required
                            />
                        </label>

                        <div className="checkout-summary">
                            {orderError && (
                                <p className="error-message">
                                    {orderError}
                                </p>
                            )}

                            <h3>Order Summary</h3>

                            <p>Items: {totalCartItems}</p>

                            <p>Subtotal: ₹{cartTotal.toFixed(2)}</p>

                            <p>Delivery: ₹{deliveryCharge.toFixed(2)}</p>

                            <h2>Final Total: ₹{finalTotal.toFixed(2)}</h2>

                        </div>

                        <button
                            type="submit"
                            disabled={cart.length === 0 || isPlacingOrder}
                        >
                            {isPlacingOrder ? "Placing Order..." : "Place Order"}
                        </button>

                    </form>

                </section>

                <section className="hero" id="home">
                    <h2>Welcome to ShopZone</h2>

                    <p>
                        Discover amazing products at the best prices.
                    </p>

                    <a href="#products" className="shop-button">
                        Explore Products
                    </a>
                </section>

                <section className="form-section">
                    <h2>Add New Product</h2>

                    <form onSubmit={handleSubmit} className="product-form">
                        <label>
                            Product Name
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter product name"
                                required
                            />
                        </label>

                        <label>
                            Description
                            <input
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Enter description"
                            />
                        </label>

                        <label>
                            Price (₹)
                            <input
                                name="price"
                                type="number"
                                min="0.01"
                                step="any"
                                value={form.price}
                                onChange={handleChange}
                                placeholder="Enter price"
                                required
                            />
                        </label>

                        <label>
                            Quantity
                            <input
                                name="quantity"
                                type="number"
                                min="0"
                                step="1"
                                value={form.quantity}
                                onChange={handleChange}
                                placeholder="Enter quantity"
                                required
                            />
                        </label>

                        <button type="submit">Add Product</button>
                    </form>

                    {message && <p className="success">{message}</p>}
                    {error && <p className="error">{error}</p>}
                </section>

                <section>
                    <h2>Our Products</h2>

                    <section id="products">
                        <div className="pagination-tools">
                            <label>
                                Sort By:

                                <select
                                    value={sortBy}
                                    onChange={(event) => {
                                        const field = event.target.value;
                                        setSortBy(field);

                                        loadProductsPage(
                                            0, field, direction,
                                            searchName, minPrice, maxPrice
                                        );
                                    }}
                                >
                                    <option value="id">ID</option>
                                    <option value="name">Name</option>
                                    <option value="price">Price</option>
                                    <option value="quantity">Quantity</option>
                                </select>
                            </label>

                            <label>
                                Order:

                                <select
                                    value={direction}
                                    onChange={(event) => {
                                        const order = event.target.value;
                                        setDirection(order);

                                        loadProductsPage(
                                            0, sortBy, order,
                                            searchName, minPrice, maxPrice
                                        );
                                    }}
                                >
                                    <option value="asc">Ascending</option>
                                    <option value="desc">Descending</option>
                                </select>
                            </label>
                        </div>

                        <div className="pagination-controls">
                            <button
                                type="button"
                                disabled={page <= 0 || loading}
                                onClick={() => loadProductsPage(page - 1)}
                            >
                                Previous
                            </button>

                            <span>
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>

                            <button
                                type="button"
                                disabled={page >= totalPages - 1 || loading}
                                onClick={() => loadProductsPage(page + 1)}
                            >
                                Next
                            </button>
                        </div>

                        <div className="search-tools">
                            <form onSubmit={handleSearch} className="search-form">
                                <input
                                    type="text"
                                    value={searchName}
                                    onChange={(event) => setSearchName(event.target.value)}
                                    placeholder="Search products by name"
                                />

                                <button type="submit">Search</button>
                            </form>

                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    loadProductsPage(
                                        0,
                                        sortBy,
                                        direction,
                                        searchName,
                                        minPrice,
                                        maxPrice
                                    );
                                }}
                                className="search-form"
                            >
                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={minPrice}
                                    onChange={(event) => setMinPrice(event.target.value)}
                                    placeholder="Minimum price"
                                    required
                                />

                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={maxPrice}
                                    onChange={(event) => setMaxPrice(event.target.value)}
                                    placeholder="Maximum price"
                                    required
                                />

                                <button type="submit">Filter by Price</button>
                            </form>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearchName("");
                                    setMinPrice("");
                                    setMaxPrice("");

                                    loadProductsPage(
                                        0, sortBy, direction, "", "", ""
                                    );
                                }}
                            >
                                Show All Products
                            </button>
                        </div>

                        {editingId !== null && (
                            <section className="form-section">
                                <h2>Edit Product</h2>

                                <form onSubmit={handleUpdate} className="product-form">
                                    <label>
                                        Product Name
                                        <input
                                            name="name"
                                            value={editForm.name}
                                            onChange={handleEditChange}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Description
                                        <input
                                            name="description"
                                            value={editForm.description}
                                            onChange={handleEditChange}
                                        />
                                    </label>

                                    <label>
                                        Price (₹)
                                        <input
                                            name="price"
                                            type="number"
                                            min="0.01"
                                            step="any"
                                            value={editForm.price}
                                            onChange={handleEditChange}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Quantity
                                        <input
                                            name="quantity"
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={editForm.quantity}
                                            onChange={handleEditChange}
                                            required
                                        />
                                    </label>

                                    <button type="submit">Update Product</button>

                                    <button
                                        type="button"
                                        className="cancel-button"
                                        onClick={() => setEditingId(null)}
                                    >
                                        Cancel
                                    </button>
                                </form>
                            </section>
                        )}

                        {loading && <p>Loading products...</p>}

                        {!loading && !error && products.length === 0 && (
                            <p>No products available yet.</p>
                        )}

                        <div className="product-grid">
                            {products.map((product) => (
                                <article className="product-card" key={product.id}>
                                    <div className="product-image">
                                        <span>🛍️</span>
                                    </div>

                                    <div className="product-details">
                                        <h3>{product.name}</h3>

                                        <p>{product.description}</p>

                                        <h3 className="price">
                                            ₹{product.price}
                                        </h3>

                                        <p>
                                            Available quantity: {product.quantity}
                                        </p>

                                        <div className="product-actions">
                                            <button
                                                type="button"
                                                className="edit-button"
                                                onClick={() => handleEdit(product)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-button"
                                                onClick={() => handleDelete(product.id)}
                                            >
                                                Delete
                                            </button>

                                            <button
                                                type="button"
                                                className="cart-button"
                                                onClick={() => handleAddToCart(product)}
                                            >
                                                Add to Cart
                                            </button>

                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </section>
            </main>
        </div>
    );
}

export default App;
