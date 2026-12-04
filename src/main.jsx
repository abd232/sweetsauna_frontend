/*
 * main.jsx — starts the app. It wraps everything in the "providers" the app needs:
 *   QueryClientProvider → loading data from the backend (TanStack Query)
 *   BrowserRouter       → page navigation (React Router)
 *   CustomerProvider    → who the shopper is + the sign-in pop-up (phone + SMS code)
 *   CartProvider        → the shopping cart (saved on the server; needs a signed-in shopper)
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import CartProvider from './cart/CartProvider'
import CustomerProvider from './customer/CustomerProvider'
import App from './App.jsx'
import './styles/theme.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // reuse loaded data for 1 minute before asking the backend again
      retry: 1, // if a request fails, try once more before showing an error
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CustomerProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </CustomerProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
