import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { createChart, IChartApi, ISeriesApi, UTCTimestamp, CandlestickData, ColorType, PriceScaleMode } from 'lightweight-charts';
import { environment } from '../../environments/environment';
import { SocketService } from '../services/socket.service';

@Component({
  selector: 'app-candlestick-chart',
  standalone: true,
  imports: [CommonModule],
  template: '<div #chartContainer></div>',
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class CandlestickChartComponent implements OnInit, OnDestroy {
  @ViewChild('chartContainer', { static: true }) chartContainer!: ElementRef;
  private chart!: IChartApi;
  private series!: ISeriesApi<'Candlestick'>;
  private eventSource!: EventSource;
  private graphUrl: string = '';
  protected tokenAddress: string = '';
  private resizeObserver!: ResizeObserver;

  constructor(
    private route: ActivatedRoute,
    private socketService: SocketService
  ) {}

  ngOnInit(): void {
    this.initializeChart();
    this.route.paramMap.subscribe((params) => {
      this.tokenAddress = params.get('id') as string;
      this.graphUrl = `${environment.TRADE_URL}${this.tokenAddress}`;
      this.initializeSSEConnection();
    });

    this.socketService.listenForBuyToken().subscribe((data) => {
      console.log('Buy token event:', data);
      this.closeSSEConnection(); // Close existing connection
      this.initializeSSEConnection(); // Re-establish connection
      this.fetchData(data.graphData);
      this.graphUrl = `${environment.TRADE_URL}${this.tokenAddress}`;
     
    });
  }

  ngAfterViewInit(): void {
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(this.chartContainer.nativeElement);
  }

  ngOnDestroy(): void {
    this.closeSSEConnection();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    window.removeEventListener('resize', this.handleResize.bind(this));

    // Not sure if this is needed
    // if (this.chart) {
    //   this.chart.remove();
    // }
  }

  /**
   * Creates and configures a Lightweight Chart instance.
   * - Sets up chart layout with text color and background color.
   * - Adds a candlestick series with custom colors and price format for small values.
   * - Configures the right-side price scale for small price movements.
   */
  private initializeChart(): void {
    const chartHeight = window.innerWidth < 480 ? 250 : window.innerWidth < 767 ? 350 : 500;
    this.chart = createChart(this.chartContainer.nativeElement, {
      layout: {
        textColor: 'white',
        background: 'black',
      } as any,
      height: chartHeight,
      grid: {
        vertLines: { color: '#444' },
        horzLines: { color: '#444' },
      },
      crosshair: {
        mode: 1,
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
    });

    this.series = this.chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
      borderUpColor: '#26a69a',
      borderDownColor: '#ef5350',
      priceFormat: {
        type: 'price',
        precision: 14, // Handle up to 10 decimals for small values
        minMove: 0.0000000000001, // Allow tiny price movements
      },
      priceScaleId: 'right',
    });

    this.series.priceScale().applyOptions({
      autoScale: true,
      mode: PriceScaleMode.Normal, // Use Normal mode; switch to Logarithmic if needed
      scaleMargins: {
        top: 0.1,
        bottom: 0.1,
      },
    });

    window.addEventListener('resize', this.handleResize.bind(this));
  }

  /**
   * Handles window/container resize to adjust chart dimensions and fit content.
   */
  private handleResize(): void {
    if (!this.chart) return;
    const container = this.chartContainer.nativeElement as HTMLElement;
    const width = container.clientWidth;
    const height = container.clientHeight || (window.innerWidth < 480 ? 250 : window.innerWidth < 767 ? 350 : 500);

    // This is not needed as the chart is responsive
    // this.chart.resize(width, height);
    // this.chart.timeScale().fitContent();
  }

  /**
   * Establishes a Server-Sent Events (SSE) connection to receive real-time candlestick data.
   * - Parses incoming data and updates the candlestick series.
   * - Ensures data is sorted by time and fits the chart's time scale.
   * - Logs errors for debugging.
   */
  private initializeSSEConnection(): void {
    this.closeSSEConnection(); // Ensure no duplicate connections
    this.eventSource = new EventSource(this.graphUrl);

    this.eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Received SSE data:', data); // Debug: Log raw data
        this.fetchData(data)
       
      } catch (error) {
        console.error('Error processing SSE data:', error);
      }
    };

    this.eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);
      this.closeSSEConnection();
    };
  }

  /**
   * Fetch and update the candlestick series with the provided data.
   * @param data 
   * @returns 
   */
  fetchData(data: any){
     if (Array.isArray(data)) {
          const newData: CandlestickData[] = data
            .map((item: any) => ({
              time: Number(item.time) as UTCTimestamp,
              open: parseFloat(item.open),
              high: parseFloat(item.high),
              low: parseFloat(item.low),
              close: parseFloat(item.close),
            }))
            .filter(
              (item) =>
                !isNaN(item.time) &&
                !isNaN(item.open) &&
                !isNaN(item.high) &&
                !isNaN(item.low) &&
                !isNaN(item.close)
            ); // Filter out invalid data

          if (newData.length === 0) {
            console.warn('No valid candlestick data to display');
            return;
          }

          // Sort by time to ensure correct order
          newData.sort((a, b) => Number(a.time) - Number(b.time));

          this.series.setData(newData); // Overwrite with full dataset
          // this.chart.timeScale().fitContent(); // Adjust time scale to show all candles
          console.log('Updated chart with data:', newData); // Debug: Log processed data
        } else {
          console.error('Unexpected data format:', data);
        }
  }

  /**
   * Safely closes the existing SSE connection to prevent resource leaks.
   * Logs a message indicating that the connection has been closed.
   */
  private closeSSEConnection(): void {
    if (this.eventSource) {
      this.eventSource.close();
      console.log('SSE connection closed.');
    }
  }
}