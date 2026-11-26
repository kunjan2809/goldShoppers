import ReactDOM from 'react-dom'
import App from "./App"
import StoreProvider from './utils/store'
import SaleStoreProvider from './utils/saleStore'

ReactDOM.render(<StoreProvider>
    <SaleStoreProvider>
        <App />
    </SaleStoreProvider>
</StoreProvider>, document.getElementById('root'))