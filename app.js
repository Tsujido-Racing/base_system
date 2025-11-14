// Firebase Firestoreのインポート
import { 
    collection, 
    addDoc, 
    getDocs, 
    getDoc,
    doc, 
    updateDoc, 
    deleteDoc, 
    query, 
    orderBy,
    onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// タブ切り替え機能（Firebaseに依存しない）
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // すべてのタブボタンとコンテンツからactiveクラスを削除
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // クリックされたタブをアクティブに
            button.classList.add('active');
            const targetContent = document.getElementById(`${targetTab}-tab`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
            
            // 支払い待ちリストタブの場合はリストを更新
            if (targetTab === 'payments' && window.db) {
                loadPaymentList();
            }
        });
    });
}

// DOMContentLoadedイベント
document.addEventListener('DOMContentLoaded', function() {
    // タブ切り替え機能を初期化（Firebaseに依存しない）
    initTabs();

    // Firebaseが初期化されるまで待機してからデータを読み込む
    function waitForFirebase() {
        if (window.db) {
            // 初期データ読み込み
            loadOrders();
            loadPurchases();
            loadOrdersForSelect(); // 発注品モーダルの選択肢用
        } else {
            // Firebaseがまだ初期化されていない場合、少し待ってから再試行
            setTimeout(waitForFirebase, 100);
        }
    }
    
    waitForFirebase();
});

// ==================== 受注品管理 ====================

// 受注品一覧の読み込み
async function loadOrders() {
    if (!window.db) {
        const tbody = document.getElementById('orders-tbody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><p>Firebaseが設定されていません。firebase-config.jsを設定してください。</p></td></tr>';
        }
        return;
    }
    
    try {
        const ordersRef = collection(window.db, 'orders');
        const q = query(ordersRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        
        const tbody = document.getElementById('orders-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (snapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><p>データがありません</p></td></tr>';
            return;
        }
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const row = createOrderRow(doc.id, data);
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('受注品の読み込みエラー:', error);
        const tbody = document.getElementById('orders-tbody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><p>データの読み込みに失敗しました</p></td></tr>';
        }
    }
}

// 受注品行の作成
function createOrderRow(id, data) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${escapeHtml(data.customer || '')}</td>
        <td>${escapeHtml(data.name || '')}</td>
        <td>${data.partsList ? `<a href="${data.partsList}" target="_blank" class="link">リンク</a>` : '-'}</td>
        <td>${data.quote ? `<a href="${data.quote}" target="_blank" class="link">リンク</a>` : '-'}</td>
        <td>${formatDate(data.deadline, data.deadlineUndefined)}</td>
        <td>${formatDate(data.measurementDate, data.measurementDateUndefined)}</td>
        <td>${formatDate(data.couplingDate, data.couplingDateUndefined)}</td>
        <td>
            <button class="btn btn-edit" onclick="editOrder('${id}')">編集</button>
            <button class="btn btn-danger" onclick="deleteOrder('${id}')">削除</button>
        </td>
    `;
    return tr;
}

// 受注品検索
function searchOrders() {
    const searchTerm = document.getElementById('order-search').value.toLowerCase();
    const rows = document.querySelectorAll('#orders-tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}
window.searchOrders = searchOrders;

// 受注品モーダルを開く
function openOrderModal(id = null) {
    const modal = document.getElementById('order-modal');
    const form = document.getElementById('order-form');
    const title = document.getElementById('order-modal-title');
    
    form.reset();
    document.getElementById('order-id').value = id || '';
    title.textContent = id ? '受注品編集' : '受注品登録';
    
    // 未定チェックボックスをリセット
    document.getElementById('order-deadline-undefined').checked = false;
    document.getElementById('order-measurement-date-undefined').checked = false;
    document.getElementById('order-coupling-date-undefined').checked = false;
    toggleDateInput('order-deadline', false);
    toggleDateInput('order-measurement-date', false);
    toggleDateInput('order-coupling-date', false);
    
    if (id) {
        // 編集モード: データを読み込む
        loadOrderData(id);
    }
    
    modal.classList.add('active');
}
// グローバルスコープに公開（HTMLのonclickからアクセス可能にする）
window.openOrderModal = openOrderModal;

// 受注品データの読み込み
async function loadOrderData(id) {
    if (!window.db) {
        alert('Firebaseが設定されていません。firebase-config.jsを設定してください。');
        return;
    }
    
    try {
        const docRef = doc(window.db, 'orders', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const orderData = docSnap.data();
            document.getElementById('order-customer').value = orderData.customer || '';
            document.getElementById('order-name').value = orderData.name || '';
            document.getElementById('order-parts-list').value = orderData.partsList || '';
            document.getElementById('order-quote').value = orderData.quote || '';
            document.getElementById('order-deadline').value = orderData.deadline || '';
            document.getElementById('order-deadline-undefined').checked = orderData.deadlineUndefined || false;
            toggleDateInput('order-deadline', orderData.deadlineUndefined || false);
            document.getElementById('order-measurement-date').value = orderData.measurementDate || '';
            document.getElementById('order-measurement-date-undefined').checked = orderData.measurementDateUndefined || false;
            toggleDateInput('order-measurement-date', orderData.measurementDateUndefined || false);
            document.getElementById('order-coupling-date').value = orderData.couplingDate || '';
            document.getElementById('order-coupling-date-undefined').checked = orderData.couplingDateUndefined || false;
            toggleDateInput('order-coupling-date', orderData.couplingDateUndefined || false);
            document.getElementById('order-notes').value = orderData.notes || '';
        }
    } catch (error) {
        console.error('データ読み込みエラー:', error);
        alert('データの読み込みに失敗しました');
    }
}

// 受注品モーダルを閉じる
function closeOrderModal() {
    document.getElementById('order-modal').classList.remove('active');
}
window.closeOrderModal = closeOrderModal;

// 受注品フォーム送信
const orderForm = document.getElementById('order-form');
if (orderForm) {
    orderForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!window.db) {
            alert('Firebaseが設定されていません。firebase-config.jsを設定してください。');
            return;
        }
        
        const id = document.getElementById('order-id').value;
        const data = {
            customer: document.getElementById('order-customer').value,
            name: document.getElementById('order-name').value,
            partsList: document.getElementById('order-parts-list').value,
            quote: document.getElementById('order-quote').value,
            deadline: document.getElementById('order-deadline').value,
            deadlineUndefined: document.getElementById('order-deadline-undefined').checked,
            measurementDate: document.getElementById('order-measurement-date').value,
            measurementDateUndefined: document.getElementById('order-measurement-date-undefined').checked,
            couplingDate: document.getElementById('order-coupling-date').value,
            couplingDateUndefined: document.getElementById('order-coupling-date-undefined').checked,
            notes: document.getElementById('order-notes').value,
            updatedAt: new Date().toISOString()
        };
        
        try {
            if (id) {
                // 更新
                const docRef = doc(window.db, 'orders', id);
                await updateDoc(docRef, data);
            } else {
                // 新規作成
                data.createdAt = new Date().toISOString();
                await addDoc(collection(window.db, 'orders'), data);
            }
            
            closeOrderModal();
            loadOrders();
            loadOrdersForSelect(); // 発注品モーダルの選択肢も更新
            alert('保存しました');
        } catch (error) {
            console.error('保存エラー:', error);
            alert('保存に失敗しました');
        }
    });
}

// 受注品編集
async function editOrder(id) {
    openOrderModal(id);
}
window.editOrder = editOrder;

// 受注品削除
async function deleteOrder(id) {
    if (!confirm('本当に削除しますか？')) return;
    
    if (!window.db) {
        alert('Firebaseが設定されていません。firebase-config.jsを設定してください。');
        return;
    }
    
    try {
        await deleteDoc(doc(window.db, 'orders', id));
        loadOrders();
        loadOrdersForSelect();
        alert('削除しました');
    } catch (error) {
        console.error('削除エラー:', error);
        alert('削除に失敗しました');
    }
}
window.deleteOrder = deleteOrder;

// ==================== 発注品管理 ====================

// 発注品一覧の読み込み
async function loadPurchases() {
    if (!window.db) {
        const tbody = document.getElementById('purchases-tbody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><p>Firebaseが設定されていません。firebase-config.jsを設定してください。</p></td></tr>';
        }
        return;
    }
    
    try {
        const purchasesRef = collection(window.db, 'purchases');
        const q = query(purchasesRef, orderBy('orderDate', 'desc'));
        const snapshot = await getDocs(q);
        
        const tbody = document.getElementById('purchases-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (snapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><p>データがありません</p></td></tr>';
            return;
        }
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const row = createPurchaseRow(doc.id, data);
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('発注品の読み込みエラー:', error);
        const tbody = document.getElementById('purchases-tbody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><p>データの読み込みに失敗しました</p></td></tr>';
        }
    }
}

// 発注品行の作成
function createPurchaseRow(id, data) {
    const tr = document.createElement('tr');
    const relatedOrderName = data.relatedOrderName || '-';
    const paymentRequired = data.paymentRequired ? '✓' : '-';
    
    tr.innerHTML = `
        <td>${escapeHtml(data.name || '')}</td>
        <td>${formatDate(data.orderDate, data.orderDateUndefined)}</td>
        <td>${formatDate(data.deliveryDate, data.deliveryDateUndefined)}</td>
        <td><span class="status-badge status-${data.status}">${escapeHtml(data.status || '')}</span></td>
        <td>${escapeHtml(relatedOrderName)}</td>
        <td>${paymentRequired}</td>
        <td>
            <button class="btn btn-edit" onclick="editPurchase('${id}')">編集</button>
            <button class="btn btn-danger" onclick="deletePurchase('${id}')">削除</button>
        </td>
    `;
    return tr;
}

// 発注品検索
function searchPurchases() {
    const searchTerm = document.getElementById('purchase-search').value.toLowerCase();
    const rows = document.querySelectorAll('#purchases-tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}
window.searchPurchases = searchPurchases;

// 発注品モーダルを開く
function openPurchaseModal(id = null) {
    const modal = document.getElementById('purchase-modal');
    const form = document.getElementById('purchase-form');
    const title = document.getElementById('purchase-modal-title');
    
    form.reset();
    document.getElementById('purchase-id').value = id || '';
    title.textContent = id ? '発注品編集' : '発注品登録';
    
    // 未定チェックボックスをリセット
    document.getElementById('purchase-order-date-undefined').checked = false;
    document.getElementById('purchase-delivery-date-undefined').checked = false;
    toggleDateInput('purchase-order-date', false);
    toggleDateInput('purchase-delivery-date', false);
    
    // 受注品の選択肢を読み込む
    loadOrdersForSelect();
    
    if (id) {
        loadPurchaseData(id);
    }
    
    modal.classList.add('active');
}
window.openPurchaseModal = openPurchaseModal;

// 発注品データの読み込み
async function loadPurchaseData(id) {
    if (!window.db) {
        alert('Firebaseが設定されていません。firebase-config.jsを設定してください。');
        return;
    }
    
    try {
        const docRef = doc(window.db, 'purchases', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const purchaseData = docSnap.data();
            document.getElementById('purchase-name').value = purchaseData.name || '';
            document.getElementById('purchase-order-date').value = purchaseData.orderDate || '';
            document.getElementById('purchase-order-date-undefined').checked = purchaseData.orderDateUndefined || false;
            toggleDateInput('purchase-order-date', purchaseData.orderDateUndefined || false);
            document.getElementById('purchase-delivery-date').value = purchaseData.deliveryDate || '';
            document.getElementById('purchase-delivery-date-undefined').checked = purchaseData.deliveryDateUndefined || false;
            toggleDateInput('purchase-delivery-date', purchaseData.deliveryDateUndefined || false);
            document.getElementById('purchase-status').value = purchaseData.status || '発注前';
            document.getElementById('purchase-related-order').value = purchaseData.relatedOrderId || '';
            document.getElementById('purchase-payment-required').checked = purchaseData.paymentRequired || false;
            document.getElementById('purchase-invoice-url').value = purchaseData.invoiceUrl || '';
            document.getElementById('purchase-notes').value = purchaseData.notes || '';
        }
    } catch (error) {
        console.error('データ読み込みエラー:', error);
        alert('データの読み込みに失敗しました');
    }
}

// 発注品モーダルを閉じる
function closePurchaseModal() {
    document.getElementById('purchase-modal').classList.remove('active');
}
window.closePurchaseModal = closePurchaseModal;

// 発注品フォーム送信
const purchaseForm = document.getElementById('purchase-form');
if (purchaseForm) {
    purchaseForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!window.db) {
            alert('Firebaseが設定されていません。firebase-config.jsを設定してください。');
            return;
        }
        
        const id = document.getElementById('purchase-id').value;
        const relatedOrderId = document.getElementById('purchase-related-order').value;
        
        // 関連注文の名前を取得
        let relatedOrderName = '';
        if (relatedOrderId) {
            const ordersSnap = await getDocs(collection(window.db, 'orders'));
            ordersSnap.forEach(doc => {
                if (doc.id === relatedOrderId) {
                    relatedOrderName = doc.data().name || '';
                }
            });
        }
        
        const data = {
            name: document.getElementById('purchase-name').value,
            orderDate: document.getElementById('purchase-order-date').value,
            orderDateUndefined: document.getElementById('purchase-order-date-undefined').checked,
            deliveryDate: document.getElementById('purchase-delivery-date').value,
            deliveryDateUndefined: document.getElementById('purchase-delivery-date-undefined').checked,
            status: document.getElementById('purchase-status').value,
            relatedOrderId: relatedOrderId || null,
            relatedOrderName: relatedOrderName,
            paymentRequired: document.getElementById('purchase-payment-required').checked,
            invoiceUrl: document.getElementById('purchase-invoice-url').value,
            notes: document.getElementById('purchase-notes').value,
            updatedAt: new Date().toISOString()
        };
        
        try {
            if (id) {
                const docRef = doc(window.db, 'purchases', id);
                await updateDoc(docRef, data);
            } else {
                data.createdAt = new Date().toISOString();
                await addDoc(collection(window.db, 'purchases'), data);
            }
            
            closePurchaseModal();
            loadPurchases();
            alert('保存しました');
        } catch (error) {
            console.error('保存エラー:', error);
            alert('保存に失敗しました');
        }
    });
}

// 発注品編集
async function editPurchase(id) {
    openPurchaseModal(id);
}
window.editPurchase = editPurchase;

// 発注品削除
async function deletePurchase(id) {
    if (!confirm('本当に削除しますか？')) return;
    
    if (!window.db) {
        alert('Firebaseが設定されていません。firebase-config.jsを設定してください。');
        return;
    }
    
    try {
        await deleteDoc(doc(window.db, 'purchases', id));
        loadPurchases();
        alert('削除しました');
    } catch (error) {
        console.error('削除エラー:', error);
        alert('削除に失敗しました');
    }
}
window.deletePurchase = deletePurchase;

// 受注品選択肢の読み込み（発注品モーダル用）
async function loadOrdersForSelect() {
    if (!window.db) {
        return;
    }
    
    try {
        const ordersRef = collection(window.db, 'orders');
        const q = query(ordersRef, orderBy('name'));
        const snapshot = await getDocs(q);
        
        const select = document.getElementById('purchase-related-order');
        if (!select) return;
        
        const currentValue = select.value;
        
        // デフォルトオプションを残して、その他をクリア
        select.innerHTML = '<option value="">選択してください</option>';
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const option = document.createElement('option');
            option.value = doc.id;
            option.textContent = `${data.name} (${data.customer || ''})`;
            select.appendChild(option);
        });
        
        // 元の値を復元（編集モードの場合）
        if (currentValue) {
            select.value = currentValue;
        }
    } catch (error) {
        console.error('受注品選択肢の読み込みエラー:', error);
    }
}

// ==================== 支払い待ちリスト ====================

// 支払い待ちリストの読み込み
async function loadPaymentList() {
    if (!window.db) {
        const tbody = document.getElementById('payments-tbody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><p>Firebaseが設定されていません。firebase-config.jsを設定してください。</p></td></tr>';
        }
        return;
    }
    
    try {
        const purchasesRef = collection(window.db, 'purchases');
        const snapshot = await getDocs(purchasesRef);
        
        const tbody = document.getElementById('payments-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        const paymentItems = [];
        
        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.paymentRequired) {
                paymentItems.push({ id: doc.id, ...data });
            }
        });
        
        if (paymentItems.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><p>支払い待ちの項目はありません</p></td></tr>';
            return;
        }
        
        // 納品予定日でソート
        paymentItems.sort((a, b) => {
            const dateA = a.deliveryDate || '';
            const dateB = b.deliveryDate || '';
            return dateA.localeCompare(dateB);
        });
        
        paymentItems.forEach(item => {
            const row = createPaymentRow(item.id, item);
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('支払い待ちリストの読み込みエラー:', error);
        const tbody = document.getElementById('payments-tbody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><p>データの読み込みに失敗しました</p></td></tr>';
        }
    }
}

// 支払い待ち行の作成
function createPaymentRow(id, data) {
    const tr = document.createElement('tr');
    const relatedOrderName = data.relatedOrderName || '-';
    const invoiceLink = data.invoiceUrl ? `<a href="${data.invoiceUrl}" target="_blank" class="link">PDF</a>` : '-';
    
    tr.innerHTML = `
        <td>${escapeHtml(data.name || '')}</td>
        <td>${formatDate(data.orderDate, data.orderDateUndefined)}</td>
        <td>${formatDate(data.deliveryDate, data.deliveryDateUndefined)}</td>
        <td><span class="status-badge status-${data.status}">${escapeHtml(data.status || '')}</span></td>
        <td>${escapeHtml(relatedOrderName)}</td>
        <td>${invoiceLink}</td>
        <td>
            <button class="btn btn-edit" onclick="editPurchase('${id}')">編集</button>
        </td>
    `;
    return tr;
}

// 支払い待ちリストの更新
function refreshPaymentList() {
    loadPaymentList();
}
window.refreshPaymentList = refreshPaymentList;

// ==================== ユーティリティ関数 ====================

// HTMLエスケープ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 日付フォーマット（未定対応）
function formatDate(dateString, isUndefined = false) {
    if (isUndefined) return '未定';
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('ja-JP');
    } catch (e) {
        return dateString;
    }
}

// 日付入力の未定チェックボックス切り替え
function toggleDateInput(inputId, isUndefined) {
    const input = document.getElementById(inputId);
    if (input) {
        input.disabled = isUndefined;
        if (isUndefined) {
            input.value = '';
        }
    }
}
window.toggleDateInput = toggleDateInput;

