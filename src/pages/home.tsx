import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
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
        borderColor: '#007BFF',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#007BFF',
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
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: '#ffffff',
            bodyColor: '#ffffff',
            borderColor: '#007BFF',
            borderWidth: 1,
            cornerRadius: 8,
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
                family: 'Lato',
                size: 14,
                weight: '500'
              },
              color: '#212529'
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.1)',
            },
            ticks: {
              color: '#6c757d',
              font: {
                family: 'Lato',
                size: 12
              }
            }
          },
          y: {
            title: {
              display: true,
              text: 'Cumulative Memory (%)',
              font: {
                family: 'Lato',
                size: 14,
                weight: '500'
              },
              color: '#212529'
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.1)',
            },
            ticks: {
              color: '#6c757d',
              font: {
                family: 'Lato',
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
          ctx.strokeStyle = '#dc3545';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(halfLifeX, chartInstanceRef.current.scales.y.top);
          ctx.lineTo(halfLifeX, chartInstanceRef.current.scales.y.bottom);
          ctx.stroke();

          // Add label
          ctx.fillStyle = '#dc3545';
          ctx.font = 'bold 12px Lato';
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

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5"
      style={{ backgroundColor: 'var(--chronos-bg)' }}
    >
      <main className="chronos-main-container" data-testid="main-container">
        {/* Header */}
        <div className="text-center mb-10">
          <h1
            className="text-4xl font-semibold mb-4"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--chronos-text-primary)' }}
            data-testid="title"
          >
            Chronos Mirror
          </h1>
          <p
            className="text-lg font-light leading-relaxed text-gray-600"
            style={{ fontFamily: 'var(--font-sans)' }}
            data-testid="subtitle"
          >
            Discover your psychological memory half-life – the age at which you'll have accumulated half of all your lifetime memories.
            This contemplative tool visualizes how our perception of time changes as we age.
          </p>
        </div>

        {/* Controls */}
        <Card className="p-8 mb-10 bg-gray-50 border border-gray-200" data-testid="controls-section">
          <div className="flex flex-col gap-6">
            {/* Life Expectancy Slider */}
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="life-expectancy-slider"
                  className="text-lg font-medium"
                  style={{ fontFamily: 'var(--font-sans)' }}
                  data-testid="slider-label"
                >
                  Life Expectancy
                </label>
                <span
                  className="px-3 py-1 rounded-full text-white font-semibold text-sm"
                  style={{ backgroundColor: 'var(--chronos-accent)' }}
                  data-testid="slider-value"
                >
                  {lifeExpectancy} years
                </span>
              </div>
              <Slider
                id="life-expectancy-slider"
                value={[lifeExpectancy]}
                onValueChange={handleSliderChange}
                min={2}
                max={200}
                step={1}
                className="chronos-slider"
                data-testid="life-expectancy-slider"
              />
            </div>

            {/* Pre-Time Dilation Slider */}
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="pre-time-dilation-slider"
                  className="text-lg font-medium"
                  style={{ fontFamily: 'var(--font-sans)' }}
                  data-testid="pre-time-dilation-label"
                >
                  Period Pre-Time Dilation
                </label>
                <span
                  className="px-3 py-1 rounded-full text-white font-semibold text-sm"
                  style={{ backgroundColor: 'var(--chronos-accent)' }}
                  data-testid="pre-time-dilation-value"
                >
                  {preTimeDilation} years
                </span>
              </div>
              <Slider
                id="pre-time-dilation-slider"
                value={[preTimeDilation]}
                onValueChange={handlePreTimeDilationChange}
                min={0}
                max={10}
                step={1}
                className="chronos-slider"
                data-testid="pre-time-dilation-slider"
              />
              <p
                className="text-sm text-gray-600 mt-2"
                style={{ fontFamily: 'var(--font-sans)' }}
                data-testid="pre-time-dilation-description"
              >
                Years before memory formation begins. During this period, each year has weight of 0.
              </p>
            </div>

            {/* Marriage Calculator */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="marriage-calculator-checkbox"
                  checked={showMarriageCalculator}
                  onCheckedChange={(checked) => setShowMarriageCalculator(checked === true)}
                  data-testid="marriage-calculator-checkbox"
                />
                <label
                  htmlFor="marriage-calculator-checkbox"
                  className="text-lg font-medium cursor-pointer"
                  style={{ fontFamily: 'var(--font-sans)' }}
                  data-testid="marriage-calculator-label"
                >
                  Age of Marriage
                </label>
              </div>

              {showMarriageCalculator && (
                <div className="flex flex-col gap-4 pl-6 border-l-2 border-gray-200">
                  <div className="flex justify-between items-center">
                    <label
                      htmlFor="marriage-age-slider"
                      className="text-base font-medium"
                      style={{ fontFamily: 'var(--font-sans)' }}
                      data-testid="marriage-age-label"
                    >
                      Marriage Age
                    </label>
                    <span
                      className="px-3 py-1 rounded-full text-white font-semibold text-sm"
                      style={{ backgroundColor: 'var(--chronos-accent)' }}
                      data-testid="marriage-age-value"
                    >
                      {marriageAge} years
                    </span>
                  </div>
                  <Slider
                    id="marriage-age-slider"
                    value={[marriageAge]}
                    onValueChange={handleMarriageAgeChange}
                    min={Math.max(16, preTimeDilation + 1)}
                    max={lifeExpectancy - 1}
                    step={1}
                    className="chronos-slider"
                    data-testid="marriage-age-slider"
                  />
                  <p
                    className="text-sm text-gray-600 mt-2"
                    style={{ fontFamily: 'var(--font-sans)' }}
                    data-testid="marriage-age-description"
                  >
                    Age when you get married. Shows what percentage of psychological memory will be from married life.
                  </p>
                </div>
              )}
            </div>

            {/* Holiday Calculator */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="holiday-calculator-checkbox"
                  checked={showHolidayCalculator}
                  onCheckedChange={(checked) => setShowHolidayCalculator(checked === true)}
                  data-testid="holiday-calculator-checkbox"
                />
                <label
                  htmlFor="holiday-calculator-checkbox"
                  className="text-lg font-medium cursor-pointer"
                  style={{ fontFamily: 'var(--font-sans)' }}
                  data-testid="holiday-calculator-label"
                >
                  Holiday Now or Later
                </label>
              </div>

              {showHolidayCalculator && (
                <div className="flex flex-col gap-4 pl-6 border-l-2 border-gray-200">
                  <div className="grid grid-cols-3 gap-4 items-end">
                    <div>
                      <label
                        htmlFor="holiday-weeks-input"
                        className="text-sm font-medium block mb-2"
                        style={{ fontFamily: 'var(--font-sans)' }}
                        data-testid="holiday-weeks-label"
                      >
                        Holiday Duration
                      </label>
                      <Input
                        id="holiday-weeks-input"
                        type="number"
                        value={holidayWeeks}
                        onChange={(e) => setHolidayWeeks(Number(e.target.value))}
                        min={1}
                        max={52}
                        className="text-center"
                        data-testid="holiday-weeks-input"
                      />
                      <span className="text-xs text-gray-500 mt-1 block">weeks</span>
                    </div>
                    <div>
                      <label
                        htmlFor="holiday-age1-input"
                        className="text-sm font-medium block mb-2"
                        style={{ fontFamily: 'var(--font-sans)' }}
                        data-testid="holiday-age1-label"
                      >
                        Age Option 1
                      </label>
                      <Input
                        id="holiday-age1-input"
                        type="number"
                        value={holidayAge1}
                        onChange={(e) => setHolidayAge1(Number(e.target.value))}
                        min={preTimeDilation + 1}
                        max={lifeExpectancy}
                        className="text-center"
                        data-testid="holiday-age1-input"
                      />
                      <span className="text-xs text-gray-500 mt-1 block">years old</span>
                    </div>
                    <div>
                      <label
                        htmlFor="holiday-age2-input"
                        className="text-sm font-medium block mb-2"
                        style={{ fontFamily: 'var(--font-sans)' }}
                        data-testid="holiday-age2-label"
                      >
                        Age Option 2
                      </label>
                      <Input
                        id="holiday-age2-input"
                        type="number"
                        value={holidayAge2}
                        onChange={(e) => setHolidayAge2(Number(e.target.value))}
                        min={preTimeDilation + 1}
                        max={lifeExpectancy}
                        className="text-center"
                        data-testid="holiday-age2-input"
                      />
                      <span className="text-xs text-gray-500 mt-1 block">years old</span>
                    </div>
                  </div>
                  <p
                    className="text-sm text-gray-600 mt-2"
                    style={{ fontFamily: 'var(--font-sans)' }}
                    data-testid="holiday-calculator-description"
                  >
                    Compare how long a holiday feels at different ages based on psychological time perception.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Result Display */}
        <Card
          className={`p-8 mb-10 bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 text-center min-h-[200px] flex flex-col items-center justify-center chronos-result-container transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          data-testid="result-container"
        >
          {result && (
            <div className="space-y-4">
              <p
                className="text-xl font-semibold leading-relaxed"
                style={{ fontFamily: 'var(--font-serif)', color: 'var(--chronos-text-primary)' }}
                data-testid="result-text"
              >
                With a life expectancy of <span className="chronos-highlight" data-testid="result-life-expectancy">{lifeExpectancy}</span> years,
                your psychological memory half-life occurs at age <span className="chronos-highlight" data-testid="result-half-life">{result.halfLifeAge}</span>.
              </p>
              <p
                className="text-lg font-medium leading-relaxed text-gray-700"
                style={{ fontFamily: 'var(--font-serif)' }}
                data-testid="result-three-quarter-text"
              >
                Your three-quarter life point is at age <span className="chronos-highlight" data-testid="result-three-quarter-life">{result.threeQuarterLifeAge}</span>.
              </p>
              {showMarriageCalculator && (
                <p
                  className="text-lg font-medium leading-relaxed text-gray-700"
                  style={{ fontFamily: 'var(--font-serif)' }}
                  data-testid="result-marriage-text"
                >
                  If you get married at <span className="chronos-highlight" data-testid="result-marriage-age">{marriageAge}</span>, you'll be married{' '}
                  <span className="chronos-highlight" data-testid="result-marriage-percentage">{calculateMarriagePercentage().toFixed(1)}%</span> of life in terms of how you remember things.
                </p>
              )}
              {showHolidayCalculator && (
                <p
                  className="text-lg font-medium leading-relaxed text-gray-700"
                  style={{ fontFamily: 'var(--font-serif)' }}
                  data-testid="result-holiday-text"
                >
                  A <span className="chronos-highlight" data-testid="result-holiday-weeks">{holidayWeeks}</span>-week holiday at age{' '}
                  <span className="chronos-highlight" data-testid="result-holiday-age1">{holidayAge1}</span> feels{' '}
                  <span className="chronos-highlight" data-testid="result-holiday-multiplier">{calculateHolidayComparison().multiplier.toFixed(1)}x</span> longer
                  than the same holiday at age <span className="chronos-highlight" data-testid="result-holiday-age2">{holidayAge2}</span>.
                </p>
              )}
            </div>
          )}
        </Card>

        {/* Chart */}
        <Card className="p-5 bg-white border border-gray-200 mb-10" data-testid="chart-container">
          <h3
            className="text-xl font-semibold text-center mb-5"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--chronos-text-primary)' }}
            data-testid="chart-title"
          >
            Cumulative Memory Formation Over Time
          </h3>
          <div className="relative h-[400px]">
            <canvas
              ref={chartRef}
              id="memory-chart"
              data-testid="memory-chart"
            />
          </div>
        </Card>

        {/* Good Reads (the list itself lives in src/content/good-reads.ts) */}
        <Card className="p-8 bg-white border border-gray-200" data-testid="good-reads-container">
          <h3
            className="text-xl font-semibold text-center mb-6"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--chronos-text-primary)' }}
            data-testid="good-reads-title"
          >
            Good Reads
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {goodReads.map((read) =>
              read.url ? (
                <a
                  key={read.title}
                  href={read.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline transition-colors"
                >
                  {read.title}
                </a>
              ) : (
                <span key={read.title} className="text-gray-600 italic">
                  {read.title}
                </span>
              )
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
