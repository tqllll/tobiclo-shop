alert(data.message);
  }
});

async function checkout() {
  if (!currentUser) {
    alert("Bạn cần đăng nhập trước");
    return;
  }

  if (cart.length === 0) {
    alert("Giỏ hàng đang trống");
    return;
  }

  const res = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      userId: currentUser.id,
      items: cart
    })
  });

  const data = await res.json();
  alert(data.message);

  if (res.ok) {
    cart = [];
    renderCart();
  }
}

document.getElementById("productForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("productName").value;
  const description = document.getElementById("productDescription").value;
  const price = document.getElementById("productPrice").value;
  const imageUrl = document.getElementById("productImage").value;

  const res = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ name, description, price, imageUrl })
  });

  const data = await res.json();
  alert(data.message);

  if (res.ok) {
    loadProducts();
  }
});

loadProducts();