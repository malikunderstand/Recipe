  // Demo recipe data
      const recipes = [
        {
          id: 1,
          name: 'Classic Pancakes',
          category: 'Breakfast',
          price: 4.99,
          img: './image2/p.jfif',
          desc: 'Fluffy homemade pancakes',
          ingredients: ['1 cup flour', '1 egg', '1 cup milk', '1 tbsp sugar'],
          steps: [
            'Mix dry ingredients',
            'Add wet ingredients',
            'Cook on griddle until golden',
          ],
        },
        {
          id: 2,
          name: 'Spaghetti Bolognese',
          category: 'Dinner',
          price: 6.99,
          img: './image2/p1.jfif',
          desc: 'Hearty meat sauce',
          ingredients: ['200g spaghetti', '100g minced meat', '1 can tomato'],
          steps: ['Cook pasta', 'Prepare sauce', 'Combine and serve'],
        },
        {
          id: 3,
          name: 'Caesar Salad',
          category: 'Lunch',
          price: 5.49,
          img: './image2/p2.jfif',
          desc: 'Crisp greens with dressing',
          ingredients: ['Lettuce', 'Croutons', 'Parmesan', 'Caesar dressing'],
          steps: ['Toss ingredients', 'Add dressing', 'Serve chilled'],
        },
        {
          id: 4,
          name: 'Chocolate Cake',
          category: 'Dessert',
          price: 7.99,
          img: './image2/p3.jfif',
          desc: 'Rich and moist',
          ingredients: ['Flour', 'Cocoa', 'Eggs', 'Sugar'],
          steps: ['Mix', 'Bake 30 min', 'Cool and frost'],
        },
      ];

      // Render grid
      const grid = document.getElementById('recipeGrid');
      function renderGrid(list) {
        grid.innerHTML = '';
        list.forEach((r) => {
          const col = document.createElement('div');
          col.className = 'col-6 col-md-3';
          col.innerHTML = `
    <div class="card recipe-card h-100">
      <img src="${r.img}" class="card-img-top" alt="${r.name}">
      <div class="card-body d-flex flex-column">
        <h6 class="card-title">${r.name}</h6>
        <p class="mb-2 small text-muted">${r.desc}</p>
        <div class="mt-auto d-flex gap-2">
          <button class="btn btn-sm btn-outline-secondary w-100 btn-view" data-id="${r.id}">View</button>
          <button class="btn btn-sm btn-primary w-100 btn-add" data-id="${r.id}">Add</button>
        </div>
      </div>
    </div>`;
          grid.appendChild(col);
        });
      }
      renderGrid(recipes);

      // Cart helpers (store objects {id, qty})
      function getCart() {
        return JSON.parse(localStorage.getItem('recipeCart') || '[]');
      }
      function setCart(c) {
        localStorage.setItem('recipeCart', JSON.stringify(c));
        updateCartUI();
      }
      function updateCartUI() {
        const c = getCart();
        document.getElementById('cartCount').textContent = c.reduce(
          (s, i) => s + i.qty,
          0
        );
        renderCartList();
      }
      updateCartUI();

      // Add button
      document.addEventListener('click', (e) => {
        if (e.target.matches('.btn-add')) {
          const id = +e.target.dataset.id;
          addToCart(id, 1);
          e.target.textContent = 'Added';
          e.target.disabled = true;
        }
        if (e.target.matches('.btn-view')) {
          const id = +e.target.dataset.id;
          openRecipeModal(id);
        }
        if (e.target.matches('.btn-cart-remove')) {
          const id = +e.target.dataset.id;
          removeFromCart(id);
        }
        if (e.target.matches('.qty-input')) {
          const id = +e.target.dataset.id;
          const val = +e.target.value;
          updateQty(id, val);
        }
      });

      function addToCart(id, qty = 1) {
        const c = getCart();
        const found = c.find((x) => x.id === id);
        if (found) found.qty += qty;
        else c.push({ id, qty });
        setCart(c);
      }
      function removeFromCart(id) {
        const c = getCart().filter((x) => x.id !== id);
        setCart(c);
      }
      function updateQty(id, qty) {
        if (qty < 1) return;
        const c = getCart();
        const item = c.find((x) => x.id === id);
        if (item) {
          item.qty = qty;
          setCart(c);
        }
      }
      function clearCart() {
        localStorage.removeItem('recipeCart');
        updateCartUI();
      }

      // Render cart offcanvas list
      function renderCartList() {
        const list = document.getElementById('cartList');
        const c = getCart();
        list.innerHTML = '';
        if (c.length === 0) {
          list.innerHTML = '<p class="small text-muted">Cart is empty.</p>';
          document.getElementById('cartTotal').textContent = '$0.00';
          return;
        }
        let total = 0;
        c.forEach((item) => {
          const r = recipes.find((x) => x.id === item.id) || {
            name: 'Unknown',
            price: 0,
            img: '',
          };
          total += r.price * item.qty;
          const div = document.createElement('div');
          div.className = 'd-flex align-items-center mb-2';
          div.innerHTML = `
    <img src="${
      r.img
    }" style="width:64px;height:48px;object-fit:cover;border-radius:6px" class="me-2">
    <div class="flex-grow-1 small">
      <strong>${r.name}</strong><br>
      <span>$${r.price.toFixed(2)}</span>
      <div class="input-group input-group-sm mt-1" style="width:120px">
        <input type="number" min="1" class="form-control qty-input" data-id="${
          r.id
        }" value="${item.qty}">
        <button class="btn btn-outline-danger btn-cart-remove" data-id="${
          r.id
        }}"><i class="fa fa-trash"></i></button>
      </div>
    </div>
  `;
          list.appendChild(div);
        });
        document.getElementById('cartTotal').textContent =
          '$' + total.toFixed(2);
      }

      // Search
      document.getElementById('searchForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const q = document
          .getElementById('searchInput')
          .value.toLowerCase()
          .trim();
        if (!q) {
          renderGrid(recipes);
          return;
        }
        const filtered = recipes.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.ingredients?.some((ing) => ing.toLowerCase().includes(q))
        );
        renderGrid(filtered);
      });

      // Category filter
      document.querySelectorAll('.badge-cat').forEach((b) =>
        b.addEventListener('click', () => {
          const cat = b.dataset.cat;
          if (cat === 'All') {
            renderGrid(recipes);
          } else {
            renderGrid(recipes.filter((r) => r.category === cat));
          }
        })
      );

      // Subscribe demo
      document
        .getElementById('subscribeForm')
        .addEventListener('submit', (e) => {
          e.preventDefault();
          document.getElementById('subMsg').style.display = 'block';
          document.getElementById('subEmail').value = '';
        });

      // View recipe modal
      const modal = new bootstrap.Modal(
        document.getElementById('viewRecipeModal')
      );
      function openRecipeModal(id) {
        const r = recipes.find((x) => x.id === id);
        if (!r) return;
        document.getElementById('modalTitle').textContent = r.name;
        document.getElementById('modalImg').src = r.img;
        const ing = document.getElementById('modalIngredients');
        ing.innerHTML = '';
        (r.ingredients || []).forEach((i) => {
          const li = document.createElement('li');
          li.textContent = i;
          ing.appendChild(li);
        });
        const steps = document.getElementById('modalSteps');
        steps.innerHTML = '';
        (r.steps || []).forEach((s) => {
          const li = document.createElement('li');
          li.textContent = s;
          steps.appendChild(li);
        });
        document.getElementById('modalAddBtn').dataset.id = id;
        modal.show();
      }

      // Modal add
      document.getElementById('modalAddBtn').addEventListener('click', () => {
        const id = +document.getElementById('modalAddBtn').dataset.id;
        addToCart(id, 1);
        modal.hide();
      });

      // Clear cart and checkout
      document.getElementById('clearCartBtn').addEventListener('click', () => {
        if (confirm('Clear cart?')) clearCart();
      });
      document.getElementById('checkoutBtn').addEventListener('click', () => {
        alert('Checkout Payment - Order Is Confrimed!');
        clearCart();
      });

      // Initialize: prefill cart if empty and disable add buttons for items already in cart
      function initButtons() {
        const c = getCart();
        document.querySelectorAll('.btn-add').forEach((b) => {
          const id = +b.dataset.id;
          if (c.some((x) => x.id === id)) {
            b.textContent = 'Added';
            b.disabled = true;
          }
        });
      }
      initButtons();
      updateCartUI();