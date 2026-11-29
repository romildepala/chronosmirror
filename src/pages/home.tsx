import { useState, useEffect, useRef } from "react";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { goodReads } from "@/content/good-reads";

declare global {
  interface Window {
    Chart: any;
  }
}

interface MemoryData {
  age: number;
  memory: number;
  cumulative: number;
}

interface CalculationResult {
  halfLifeAge: number;
  threeQuarterLifeAge: number;
  memories: MemoryData[];
  totalMemory: number;
  halfMemory: number;
  threeQuarterMemory: number;
}

export default function Home() {
  const [lifeExpectancy, setLifeExpectancy] = useState<number>(80);
  const [preTimeDilation, setPreTimeDilation] = useState<number>(4);
  const [marriageAge, setMarriageAge] = useState<number>(25);
  const [showMarriageCalculator, setShowMarriageCalculator] = useState<boolean>(false);
  const [showHolidayCalculator, setShowHolidayCalculator] = useState<boolean>(false);
  const [holidayWeeks, setHolidayWeeks] = useState<number>(2);
  const [holidayAge1, setHolidayAge1] = useState<number>(25);
  const [holidayAge2, setHolidayAge2] = useState<number>(50);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<any>(null);

  /**
   * Calculate psychological memory half-life based on life expectancy
   * Uses 1/x weighting where x is additional years after pre-time dilation period
   */
  const calculateHalfLife = (lifeExpectancy: number): CalculationResult => {
    const memories: MemoryData[] = [];
    let cumulativeMemory = 0;

    // Generate memory data for each year of life
    for (let age = 1; age <= lifeExpectancy; age++) {
      let memoryStrength: number;

      if (age <= preTimeDilation) {
        // During pre-time dilation period, no memory weight (dormant period)
        memoryStrength = 0;
      } else {
        // After pre-time dilation period, weight is 1/age (original formula)
        memoryStrength = 1 / age;
      }

      cumulativeMemory += memoryStrength;
      memories.push({
        age: age,
        memory: memoryStrength,
        cumulative: cumulativeMemory
      });
    }

    // Find half-life and three-quarter-life points
    const totalMemory = cumulativeMemory;
    const halfMemory = totalMemory / 2;
    const threeQuarterMemory = (totalMemory * 3) / 4;

    let halfLifeAge = lifeExpectancy;
    let threeQuarterLifeAge = lifeExpectancy;

    for (let i = 0; i < memories.length; i++) {
      if (memories[i].cumulative >= halfMemory && halfLifeAge === lifeExpectancy) {
        halfLifeAge = memories[i].age;
      }
      if (memories[i].cumulative >= threeQuarterMemory && threeQuarterLifeAge === lifeExpectancy) {
        threeQuarterLifeAge = memories[i].age;
      }
    }

    return {
      halfLifeAge: halfLifeAge,
      threeQuarterLifeAge: threeQuarterLifeAge,
      memories: memories,
      totalMemory: totalMemory,
      halfMemory: halfMemory,
      threeQuarterMemory: threeQuarterMemory
    };
  };

  /**
   * Update the chart with new memory data
   */
  const updateChart = (data: CalculationResult) => {
    if (!chartRef.current || !window.Chart) return;

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const chartData = {
      labels: data.memories.map(m => m.age),
      datasets: [{
        label: 'Cumulative Memory (%)',
        data: data.memories.map(m => (m.cumulative / data.totalMemory) * 100),
        borderColor: '#5A29CE',
        backgroundColor: 'rgba(90, 41, 206, 0.08)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#5A29CE',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 2
      }]
    };

    chartInstanceRef.current = new window.Chart(ctx, {
      type: 'line',
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 24 } },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#0a0a0a',
            titleColor: '#ffffff',
            bodyColor: '#ffffff',
            borderColor: '#5A29CE',
            borderWidth: 1,
            cornerRadius: 10,
            padding: 10,
            displayColors: false,
            callbacks: {
              label: function(context: any) {
                return `Age ${context.label}: ${context.parsed.y.toFixed(1)}% of memories`;
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Age (years)',
              font: {
                family: 'Plus Jakarta Sans',
                size: 14,
                weight: '600'
              },
              color: '#1a1a1a'
            },
            grid: {
              display: false,
            },
            ticks: {
              maxTicksLimit: 9,
              maxRotation: 0,
              color: '#5f5d6b',
              font: {
                family: 'Plus Jakarta Sans',
                size: 12
              }
            }
          },
          y: {
            title: {
              display: true,
              text: 'Cumulative Memory (%)',
              font: {
                family: 'Plus Jakarta Sans',
                size: 14,
                weight: '600'
              },
              color: '#1a1a1a'
            },
            grid: {
              color: 'rgba(26, 26, 26, 0.06)',
            },
            ticks: {
              color: '#5f5d6b',
              font: {
                family: 'Plus Jakarta Sans',
                size: 12
              }
            },
            min: 0,
            max: 100
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeInOutQuart'
        }
      }
    });

    // Add half-life annotation line
    setTimeout(() => {
      if (chartInstanceRef.current && chartInstanceRef.current.scales) {
        const halfLifeX = chartInstanceRef.current.scales.x.getPixelForValue(data.halfLifeAge);

        // Store original draw function
        const originalDraw = chartInstanceRef.current.draw;

        chartInstanceRef.current.draw = function() {
          originalDraw.call(this);

          // Draw half-life line
          ctx.save();
          ctx.strokeStyle = '#D32DB2';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(halfLifeX, chartInstanceRef.current.scales.y.top);
          ctx.lineTo(halfLifeX, chartInstanceRef.current.scales.y.bottom);
          ctx.stroke();

          // Add label
          ctx.fillStyle = '#D32DB2';
          ctx.font = '600 12px "Plus Jakarta Sans"';
          ctx.textAlign = 'center';
          ctx.fillText(`Half-life: ${data.halfLifeAge}`, halfLifeX, chartInstanceRef.current.scales.y.top - 10);
          ctx.restore();
        };

        chartInstanceRef.current.update('none');
      }
    }, 100);
  };

  /**
   * Main UI update function
   */
  const updateUI = () => {
    // Calculate half-life
    const calculationResult = calculateHalfLife(lifeExpectancy);

    // Update result with smooth transition
    setIsVisible(false);

    setTimeout(() => {
      setResult(calculationResult);
      setIsVisible(true);
    }, 150);

    // Update chart
    updateChart(calculationResult);
  };

  // Initialize on mount and when any parameter changes
  useEffect(() => {
    updateUI();
  }, [lifeExpectancy, preTimeDilation, marriageAge, holidayWeeks, holidayAge1, holidayAge2]);

  // Cleanup chart on unmount
  useEffect(() => {
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, []);

  const handleSliderChange = (value: number[]) => {
    setLifeExpectancy(value[0]);
  };

  const handlePreTimeDilationChange = (value: number[]) => {
    setPreTimeDilation(value[0]);
  };

  const handleMarriageAgeChange = (value: number[]) => {
    setMarriageAge(value[0]);
  };

  /**
   * Calculate what percentage of psychological memory will be from married life
   */
  const calculateMarriagePercentage = (): number => {
    if (!result || marriageAge >= lifeExpectancy) return 0;

    // Calculate total memory weight from marriage age to end of life
    let marriedMemoryWeight = 0;

    for (let age = marriageAge; age <= lifeExpectancy; age++) {
      let memoryStrength: number;

      if (age <= preTimeDilation) {
        memoryStrength = 0;
      } else {
        memoryStrength = 1 / age;
      }

      marriedMemoryWeight += memoryStrength;
    }

    // Return as percentage of total memory
    return result.totalMemory > 0 ? (marriedMemoryWeight / result.totalMemory) * 100 : 0;
  };

  /**
   * Calculate how long a holiday feels at different ages (relative to psychological time)
   */
  const calculateHolidayComparison = (): { age1Ratio: number; age2Ratio: number; multiplier: number } => {
    // Holiday duration in years (weeks / 52)
    const holidayDuration = holidayWeeks / 52;

    // Calculate psychological weight at each age
    const getAgeWeight = (age: number): number => {
      if (age <= preTimeDilation) return 0;
      return 1 / age;
    };

    const weight1 = getAgeWeight(holidayAge1);
    const weight2 = getAgeWeight(holidayAge2);

    // Holiday's psychological impact = holiday duration * age weight
    const holidayImpact1 = holidayDuration * weight1;
    const holidayImpact2 = holidayDuration * weight2;

    // How many times more impactful is the earlier holiday?
    const multiplier = weight2 > 0 ? weight1 / weight2 : 0;

    return {
      age1Ratio: holidayImpact1,
      age2Ratio: holidayImpact2,
      multiplier: multiplier
    };
  };

  const marriagePct = calculateMarriagePercentage();
  const holiday = calculateHolidayComparison();

  return (
    <div className="min-h-screen flex flex-col" data-testid="main-container">
      {/* Hero */}
      <header className="relative overflow-hidden text-white" style={{ backgroundColor: 'var(--night)' }}>
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, #D32DB2 0%, #5A29CE 45%, transparent 70%)' }}
        />
        <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
          <a href="./" className="flex items-center gap-2 font-semibold tracking-tight text-white no-underline">
            <span className="inline-block h-3 w-3 rounded-full gradient-bar" aria-hidden />
            Chronos Mirror
          </a>
          <a href="#good-reads" className="text-sm font-medium text-white/70 hover:text-white transition-colors">
            Good Reads
          </a>
        </nav>
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-16">
          <p className="eyebrow mb-5" style={{ color: 'var(--comet)' }}>Time, memory &amp; perspective</p>
          <h1 className="max-w-3xl text-5xl leading-[1.05] sm:text-7xl" data-testid="title">
            Chronos <span className="gradient-text">Mirror</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75" data-testid="subtitle">
            Discover your psychological memory half-life – the age at which you'll have accumulated half of all your lifetime memories.
            This contemplative tool visualizes how our perception of time changes as we age.
          </p>
        </div>
        <div className="gradient-bar h-1.5 w-full" aria-hidden />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Controls */}
          <section className="panel p-6 sm:p-8 lg:col-span-3" data-testid="controls-section">
            <p className="eyebrow mb-6" style={{ color: 'var(--nova)' }}>Set your numbers</p>
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center gap-4">
                  <label htmlFor="life-expectancy-slider" className="text-lg font-medium" data-testid="slider-label">
                    Life Expectancy
                  </label>
                  <span className="pill" data-testid="slider-value">{lifeExpectancy} years</span>
                </div>
                <Slider
                  id="life-expectancy-slider"
                  value={[lifeExpectancy]}
                  onValueChange={handleSliderChange}
                  min={2}
                  max={200}
                  step={1}
                  data-testid="life-expectancy-slider"
                />
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center gap-4">
                  <label htmlFor="pre-time-dilation-slider" className="text-lg font-medium" data-testid="pre-time-dilation-label">
                    Period Pre-Time Dilation
                  </label>
                  <span className="pill" data-testid="pre-time-dilation-value">{preTimeDilation} years</span>
                </div>
                <Slider
                  id="pre-time-dilation-slider"
                  value={[preTimeDilation]}
                  onValueChange={handlePreTimeDilationChange}
                  min={0}
                  max={10}
                  step={1}
                  data-testid="pre-time-dilation-slider"
                />
                <p className="text-sm" style={{ color: 'var(--soft)' }} data-testid="pre-time-dilation-description">
                  Years before memory formation begins. During this period, each year has weight of 0.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label
                  htmlFor="marriage-calculator-checkbox"
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors ${showMarriageCalculator ? 'border-[var(--nova)] bg-[#F4F0FD]' : 'hover:border-[#cfcbe0]'}`}
                  data-testid="marriage-calculator-label"
                >
                  <Checkbox
                    id="marriage-calculator-checkbox"
                    checked={showMarriageCalculator}
                    onCheckedChange={(checked) => setShowMarriageCalculator(checked === true)}
                    data-testid="marriage-calculator-checkbox"
                  />
                  <span className="font-medium">Age of Marriage</span>
                </label>
                <label
                  htmlFor="holiday-calculator-checkbox"
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors ${showHolidayCalculator ? 'border-[var(--nova)] bg-[#F4F0FD]' : 'hover:border-[#cfcbe0]'}`}
                  data-testid="holiday-calculator-label"
                >
                  <Checkbox
                    id="holiday-calculator-checkbox"
                    checked={showHolidayCalculator}
                    onCheckedChange={(checked) => setShowHolidayCalculator(checked === true)}
                    data-testid="holiday-calculator-checkbox"
                  />
                  <span className="font-medium">Holiday Now or Later</span>
                </label>
              </div>

              {showMarriageCalculator && (
                <div className="flex flex-col gap-4 border-l-2 pl-5" style={{ borderColor: 'var(--venus)' }}>
                  <div className="flex justify-between items-center gap-4">
                    <label htmlFor="marriage-age-slider" className="font-medium" data-testid="marriage-age-label">
                      Marriage Age
                    </label>
                    <span className="pill" data-testid="marriage-age-value">{marriageAge} years</span>
                  </div>
                  <Slider
                    id="marriage-age-slider"
                    value={[marriageAge]}
                    onValueChange={handleMarriageAgeChange}
                    min={Math.max(16, preTimeDilation + 1)}
                    max={lifeExpectancy - 1}
                    step={1}
                    data-testid="marriage-age-slider"
                  />
                  <p className="text-sm" style={{ color: 'var(--soft)' }} data-testid="marriage-age-description">
                    Age when you get married. Shows what percentage of psychological memory will be from married life.
                  </p>
                </div>
              )}

              {showHolidayCalculator && (
                <div className="flex flex-col gap-4 border-l-2 pl-5" style={{ borderColor: 'var(--mars)' }}>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="holiday-weeks-input" className="text-sm font-medium block mb-2" data-testid="holiday-weeks-label">
                        Holiday Duration
                      </label>
                      <Input
                        id="holiday-weeks-input"
                        type="number"
                        value={holidayWeeks}
                        onChange={(e) => setHolidayWeeks(Number(e.target.value))}
                        min={1}
                        max={52}
                        className="text-center rounded-xl"
                        data-testid="holiday-weeks-input"
                      />
                      <span className="text-xs mt-1 block" style={{ color: 'var(--soft)' }}>weeks</span>
                    </div>
                    <div>
                      <label htmlFor="holiday-age1-input" className="text-sm font-medium block mb-2" data-testid="holiday-age1-label">
                        Age Option 1
                      </label>
                      <Input
                        id="holiday-age1-input"
                        type="number"
                        value={holidayAge1}
                        onChange={(e) => setHolidayAge1(Number(e.target.value))}
                        min={preTimeDilation + 1}
                        max={lifeExpectancy}
                        className="text-center rounded-xl"
                        data-testid="holiday-age1-input"
                      />
                      <span className="text-xs mt-1 block" style={{ color: 'var(--soft)' }}>years old</span>
                    </div>
                    <div>
                      <label htmlFor="holiday-age2-input" className="text-sm font-medium block mb-2" data-testid="holiday-age2-label">
                        Age Option 2
                      </label>
                      <Input
                        id="holiday-age2-input"
                        type="number"
                        value={holidayAge2}
                        onChange={(e) => setHolidayAge2(Number(e.target.value))}
                        min={preTimeDilation + 1}
                        max={lifeExpectancy}
                        className="text-center rounded-xl"
                        data-testid="holiday-age2-input"
                      />
                      <span className="text-xs mt-1 block" style={{ color: 'var(--soft)' }}>years old</span>
                    </div>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--soft)' }} data-testid="holiday-calculator-description">
                    Compare how long a holiday feels at different ages based on psychological time perception.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Result */}
          <section
            className={`relative overflow-hidden rounded-[20px] p-6 text-white sm:p-8 lg:col-span-2 fade ${isVisible ? 'opacity-100' : 'opacity-0'}`}
            style={{ backgroundColor: 'var(--night)' }}
            data-testid="result-container"
          >
            <div className="gradient-bar absolute inset-x-0 top-0 h-1" aria-hidden />
            {result && (
              <div className="flex h-full flex-col">
                <p className="eyebrow text-white/60">Your memory half-life</p>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="stat gradient-text text-8xl font-semibold leading-none tracking-tight" data-testid="result-half-life">
                    {result.halfLifeAge}
                  </span>
                  <span className="text-lg text-white/60">years old</span>
                </div>
                <p className="mt-6 text-lg leading-relaxed text-white/85" data-testid="result-text">
                  With a life expectancy of <span className="hl" data-testid="result-life-expectancy">{lifeExpectancy}</span> years,
                  your psychological memory half-life occurs at age <span className="hl">{result.halfLifeAge}</span>.
                </p>
                <div className="mt-6 border-t border-white/10 pt-6 space-y-4 text-white/85">
                  <p data-testid="result-three-quarter-text">
                    Your three-quarter life point is at age <span className="hl" data-testid="result-three-quarter-life">{result.threeQuarterLifeAge}</span>.
                  </p>
                  {showMarriageCalculator && (
                    <p data-testid="result-marriage-text">
                      If you get married at <span className="hl" data-testid="result-marriage-age">{marriageAge}</span>, you'll be married{' '}
                      <span className="hl" data-testid="result-marriage-percentage">{marriagePct.toFixed(1)}%</span> of life in terms of how you remember things.
                    </p>
                  )}
                  {showHolidayCalculator && (
                    <p data-testid="result-holiday-text">
                      A <span className="hl" data-testid="result-holiday-weeks">{holidayWeeks}</span>-week holiday at age{' '}
                      <span className="hl" data-testid="result-holiday-age1">{holidayAge1}</span> feels{' '}
                      <span className="hl" data-testid="result-holiday-multiplier">{holiday.multiplier.toFixed(1)}x</span> longer
                      than the same holiday at age <span className="hl" data-testid="result-holiday-age2">{holidayAge2}</span>.
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Chart */}
        <section className="panel mt-6 p-5 sm:p-8" data-testid="chart-container">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow mb-2" style={{ color: 'var(--nova)' }}>The curve</p>
              <h2 className="text-2xl sm:text-3xl" data-testid="chart-title">Cumulative Memory Formation Over Time</h2>
            </div>
            <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--soft)' }}>
              <span className="flex items-center gap-2"><span className="h-0.5 w-5 rounded" style={{ background: 'var(--nova)' }} />Memories</span>
              <span className="flex items-center gap-2"><span className="h-3 w-0 border-l-2 border-dashed" style={{ borderColor: 'var(--venus)' }} />Half-life</span>
            </div>
          </div>
          <div className="relative h-[300px] sm:h-[400px]">
            <canvas ref={chartRef} id="memory-chart" data-testid="memory-chart" />
          </div>
        </section>

        {/* Good Reads (the list itself lives in src/content/good-reads.ts) */}
        <section id="good-reads" className="mt-20 scroll-mt-8" data-testid="good-reads-container">
          <p className="eyebrow mb-3" style={{ color: 'var(--venus)' }}>Library</p>
          <h2 className="text-4xl sm:text-5xl" data-testid="good-reads-title">Good Reads</h2>
          <p className="mt-3 max-w-xl text-lg" style={{ color: 'var(--soft)' }}>
            Favourite essays, books and talks.
          </p>
          <ol className="mt-10 grid gap-x-12 md:grid-cols-2">
            {goodReads.map((read, i) => {
              const cut = read.title.lastIndexOf(' - ');
              const title = cut > 0 ? read.title.slice(0, cut) : read.title;
              const author = cut > 0 ? read.title.slice(cut + 3) : '';
              const inner = (
                <>
                  <span className="stat w-7 shrink-0 text-sm font-semibold" style={{ color: 'var(--nova)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1">
                    <span className={`block font-medium leading-snug ${read.url ? '' : 'italic'}`} style={read.url ? undefined : { color: 'var(--soft)' }}>
                      {title}
                    </span>
                    {author && <span className="mt-1 block text-sm" style={{ color: 'var(--soft)' }}>{author}</span>}
                  </span>
                  {read.url && <span className="read-arrow" aria-hidden>↗</span>}
                </>
              );
              return (
                <li key={read.title}>
                  {read.url ? (
                    <a className="read-row" href={read.url} target="_blank" rel="noopener noreferrer">{inner}</a>
                  ) : (
                    <div className="read-row">{inner}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      </main>

      <footer className="text-white/60" style={{ backgroundColor: 'var(--night)' }}>
        <div className="gradient-bar h-1 w-full" aria-hidden />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm sm:px-8">
          <span className="font-semibold text-white">Chronos Mirror</span>
          <span>The days are long but the decades are short.</span>
        </div>
      </footer>
    </div>
  );
}
