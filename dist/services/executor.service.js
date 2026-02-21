"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExecutorService = void 0;
const ccxt_1 = __importDefault(require("ccxt"));
const risk_manager_service_1 = require("./risk-manager.service");
class ExecutorService {
    constructor(apiKey, secret, sandboxMode = true) {
        this.exchange = new ccxt_1.default.binance({
            apiKey: apiKey,
            secret: secret,
            timeout: 30000,
            enableRateLimit: true,
            sandboxMode: sandboxMode
        });
        this.riskManager = new risk_manager_service_1.RiskManagerService();
        this.sandboxMode = sandboxMode;
    }
    async executeTrade(symbol, signal, amount, price) {
        if (signal === 'HOLD') {
            console.log('Signal is HOLD, skipping trade execution');
            return null;
        }
        if (this.riskManager.isBotPaused()) {
            console.log('Bot is paused, skipping trade execution');
            return null;
        }
        try {
            const side = signal.toLowerCase();
            const order = await this.exchange.createMarketOrder(symbol, side, amount);
            console.log(`Order placed: ${order.symbol} ${order.side} ${order.amount} at ${order.price}`);
            return {
                id: order.id,
                symbol: order.symbol,
                side: order.side,
                amount: order.amount,
                price: order.price,
                timestamp: order.timestamp,
                status: order.status
            };
        }
        catch (error) {
            console.error('Error executing trade:', error.message);
            return null;
        }
    }
    async getAccountBalance() {
        try {
            const balance = await this.exchange.fetchBalance();
            return balance.total.USDT || balance.total.BUSD || 0;
        }
        catch (error) {
            console.error('Error fetching account balance:', error.message);
            return 0;
        }
    }
    async getCurrentPrice(symbol) {
        try {
            const ticker = await this.exchange.fetchTicker(symbol);
            return ticker.last;
        }
        catch (error) {
            console.error('Error fetching current price:', error.message);
            return 0;
        }
    }
    async getOpenPositions() {
        try {
            return [];
        }
        catch (error) {
            console.error('Error fetching open positions:', error.message);
            return [];
        }
    }
    async cancelOrder(orderId, symbol) {
        try {
            await this.exchange.cancelOrder(orderId, symbol);
            console.log(`Order ${orderId} cancelled`);
            return true;
        }
        catch (error) {
            console.error('Error cancelling order:', error.message);
            return false;
        }
    }
}
exports.ExecutorService = ExecutorService;
//# sourceMappingURL=executor.service.js.map