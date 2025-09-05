export class PerformanceMonitor {
    private metrics: Map<string, Metric> = new Map();
    private alerts: Alert[] = [];
    private thresholds: Map<string, Threshold> = new Map();

    constructor() {
        this.initializeMetrics();
        this.initializeThresholds();
        this.startMonitoring();
    }

    private initializeMetrics(): void {
        // Server metrics
        this.addMetric('server_cpu', MetricType.GAUGE);
        this.addMetric('server_memory', MetricType.GAUGE);
        this.addMetric('server_latency', MetricType.HISTOGRAM);
        
        // Game metrics
        this.addMetric('active_players', MetricType.GAUGE);
        this.addMetric('matches_in_progress', MetricType.GAUGE);
        this.addMetric('player_actions', MetricType.COUNTER);
        
        // Network metrics
        this.addMetric('websocket_connections', MetricType.GAUGE);
        this.addMetric('bandwidth_usage', MetricType.GAUGE);
        this.addMetric('message_rate', MetricType.RATE);
    }

    private initializeThresholds(): void {
        this.setThreshold('server_cpu', { warning: 70, critical: 90 });
        this.setThreshold('server_memory', { warning: 80, critical: 95 });
        this.setThreshold('server_latency', { warning: 100, critical: 200 });
        this.setThreshold('message_rate', { warning: 1000, critical: 2000 });
    }

    private addMetric(name: string, type: MetricType): void {
        this.metrics.set(name, {
            name,
            type,
            value: 0,
            timestamp: Date.now(),
            history: []
        });
    }

    private setThreshold(metricName: string, levels: { warning: number; critical: number }): void {
        this.thresholds.set(metricName, {
            warning: levels.warning,
            critical: levels.critical
        });
    }

    public recordMetric(name: string, value: number): void {
        const metric = this.metrics.get(name);
        if (!metric) return;

        // Update metric value
        metric.value = value;
        metric.timestamp = Date.now();

        // Keep history for trending
        metric.history.push({ value, timestamp: Date.now() });
        if (metric.history.length > 100) {
            metric.history.shift();
        }

        // Check thresholds
        this.checkThresholds(name, value);
    }

    private checkThresholds(metricName: string, value: number): void {
        const threshold = this.thresholds.get(metricName);
        if (!threshold) return;

        if (value >= threshold.critical) {
            this.createAlert({
                metricName,
                severity: AlertSeverity.CRITICAL,
                value,
                threshold: threshold.critical,
                timestamp: Date.now()
            });
        } else if (value >= threshold.warning) {
            this.createAlert({
                metricName,
                severity: AlertSeverity.WARNING,
                value,
                threshold: threshold.warning,
                timestamp: Date.now()
            });
        }
    }

    private createAlert(alert: Alert): void {
        this.alerts.push(alert);
        this.notifyAlert(alert);
    }

    private notifyAlert(alert: Alert): void {
        // Send alert notification
        console.log(`[${alert.severity}] ${alert.metricName}: ${alert.value} exceeded threshold ${alert.threshold}`);
        
        // Could integrate with external monitoring systems here
    }

    public getMetrics(): Map<string, Metric> {
        return this.metrics;
    }

    public getAlerts(options: { 
        severity?: AlertSeverity;
        timeRange?: number;
    } = {}): Alert[] {
        let filtered = [...this.alerts];

        if (options.severity) {
            filtered = filtered.filter(a => a.severity === options.severity);
        }

        if (options.timeRange) {
            const cutoff = Date.now() - options.timeRange;
            filtered = filtered.filter(a => a.timestamp >= cutoff);
        }

        return filtered;
    }

    public getMetricStats(name: string, timeRange: number): MetricStats {
        const metric = this.metrics.get(name);
        if (!metric) throw new Error(`Metric ${name} not found`);

        const cutoff = Date.now() - timeRange;
        const relevantHistory = metric.history.filter(h => h.timestamp >= cutoff);

        if (relevantHistory.length === 0) {
            return {
                current: metric.value,
                min: metric.value,
                max: metric.value,
                avg: metric.value
            };
        }

        const values = relevantHistory.map(h => h.value);
        return {
            current: metric.value,
            min: Math.min(...values),
            max: Math.max(...values),
            avg: values.reduce((a, b) => a + b, 0) / values.length
        };
    }

    private startMonitoring(): void {
        // Monitor system metrics
        setInterval(() => {
            this.recordSystemMetrics();
        }, 5000);

        // Clean up old data
        setInterval(() => {
            this.cleanupOldData();
        }, 3600000); // Every hour
    }

    private recordSystemMetrics(): void {
        // Record CPU usage
        this.recordMetric('server_cpu', this.getCPUUsage());
        
        // Record memory usage
        this.recordMetric('server_memory', this.getMemoryUsage());
        
        // Record other system metrics
        this.recordMetric('websocket_connections', this.getConnectionCount());
        this.recordMetric('bandwidth_usage', this.getBandwidthUsage());
    }

    private getCPUUsage(): number {
        // Implementation to get CPU usage
        return process.cpuUsage().user / 1000000;
    }

    private getMemoryUsage(): number {
        const used = process.memoryUsage();
        return (used.heapUsed / used.heapTotal) * 100;
    }

    private getConnectionCount(): number {
        // Implementation to get active WebSocket connections
        return 0; // Placeholder
    }

    private getBandwidthUsage(): number {
        // Implementation to get network bandwidth usage
        return 0; // Placeholder
    }

    private cleanupOldData(): void {
        const cutoff = Date.now() - (7 * 24 * 3600 * 1000); // 7 days
        
        // Clean up old alerts
        this.alerts = this.alerts.filter(a => a.timestamp >= cutoff);
        
        // Clean up old metric history
        for (const metric of this.metrics.values()) {
            metric.history = metric.history.filter(h => h.timestamp >= cutoff);
        }
    }
}

enum MetricType {
    COUNTER,
    GAUGE,
    HISTOGRAM,
    RATE
}

enum AlertSeverity {
    WARNING,
    CRITICAL
}

interface Metric {
    name: string;
    type: MetricType;
    value: number;
    timestamp: number;
    history: { value: number; timestamp: number; }[];
}

interface Alert {
    metricName: string;
    severity: AlertSeverity;
    value: number;
    threshold: number;
    timestamp: number;
}

interface Threshold {
    warning: number;
    critical: number;
}

interface MetricStats {
    current: number;
    min: number;
    max: number;
    avg: number;
}
