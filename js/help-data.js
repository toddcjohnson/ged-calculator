/**
 * help-data.js
 * All GED topic content and per-button contextual help.
 */

'use strict';

const HelpData = (() => {

  // ── 12 GED Topics ─────────────────────────────────────────
  const topics = [
    {
      id: 'order-of-operations',
      icon: '🔢',
      title: 'Order of Operations',
      subtitle: 'PEMDAS',
      definition: 'When a math problem has multiple operations, you must follow a specific order. The acronym PEMDAS helps you remember: Parentheses, Exponents, Multiplication, Division, Addition, Subtraction — left to right.',
      formula: { label: 'Remember', text: 'P → E → M/D → A/S (left to right)' },
      example: {
        label: 'GED Example',
        text: 'What is 3 + 4 × 2?\n\nStep 1: Multiply first: 4 × 2 = 8\nStep 2: Then add: 3 + 8 = 11\nAnswer: 11 (NOT 14)'
      },
      practice: {
        q: 'Evaluate: 2 + 3 × (8 − 2)',
        answer: '20',
        hint: 'Parentheses first: 8 − 2 = 6. Then multiply: 3 × 6 = 18. Then add: 2 + 18 = 20.'
      }
    },
    {
      id: 'fractions',
      icon: '½',
      title: 'Fractions',
      subtitle: 'Add, subtract, multiply, divide',
      definition: 'A fraction represents a part of a whole. The top number (numerator) tells how many parts you have. The bottom number (denominator) tells how many equal parts the whole is divided into.',
      formula: { label: 'Adding/Subtracting', text: 'Need same denominator → find LCD → convert → operate' },
      example: {
        label: 'GED Example',
        text: 'Add 1/4 + 1/2:\n\nLCD of 4 and 2 = 4\nConvert: 1/2 = 2/4\nAdd: 1/4 + 2/4 = 3/4\nAnswer: 3/4'
      },
      practice: {
        q: 'What is 2/3 + 1/6?',
        answer: '5/6',
        hint: 'LCD of 3 and 6 is 6. Convert 2/3 to 4/6. Then 4/6 + 1/6 = 5/6.'
      }
    },
    {
      id: 'decimals',
      icon: '0.5',
      title: 'Decimals',
      subtitle: 'Place value, converting fractions',
      definition: 'Decimals are another way to write fractions using a decimal point. Each place to the right of the decimal point gets 10 times smaller: tenths, hundredths, thousandths...',
      formula: { label: 'Fraction → Decimal', text: 'Divide numerator ÷ denominator' },
      example: {
        label: 'GED Example',
        text: 'Convert 3/4 to a decimal:\n\n3 ÷ 4 = 0.75\n\nConvert 0.6 to a fraction:\n0.6 = 6/10 = 3/5 (simplified)'
      },
      practice: {
        q: 'What is 7/8 as a decimal?',
        answer: '0.875',
        hint: 'Divide 7 ÷ 8 = 0.875'
      }
    },
    {
      id: 'percentages',
      icon: '%',
      title: 'Percentages',
      subtitle: 'Of, change, is/of formula',
      definition: '"Percent" means "per hundred." So 25% means 25 out of 100. Percentages describe parts of a whole, increases and decreases, and rates.',
      formula: { label: 'Key Formulas', text: '% of: (pct ÷ 100) × whole\nis/of: (part ÷ whole) × 100\n% change: (new−old) ÷ old × 100' },
      example: {
        label: 'GED Example',
        text: 'What is 30% of 150?\n\n30 ÷ 100 = 0.30\n0.30 × 150 = 45\nAnswer: 45\n\n18 is what % of 90?\n(18 ÷ 90) × 100 = 20%'
      },
      practice: {
        q: 'A shirt costs $40 and is on sale for 25% off. What is the sale price?',
        answer: '30',
        hint: '25% of $40 = 0.25 × 40 = $10 off. Sale price = $40 − $10 = $30.'
      }
    },
    {
      id: 'ratios',
      icon: '∶',
      title: 'Ratios & Proportions',
      subtitle: 'Cross-multiplication',
      definition: 'A ratio compares two quantities. A proportion says two ratios are equal. You can solve for a missing value by cross-multiplying.',
      formula: { label: 'Proportion Formula', text: 'a/b = c/d → a × d = b × c' },
      example: {
        label: 'GED Example',
        text: 'If 3 apples cost $1.50, how much do 10 apples cost?\n\n3/1.50 = 10/x\nCross multiply: 3x = 1.50 × 10 = 15\nx = 15 ÷ 3 = 5\nAnswer: $5.00'
      },
      practice: {
        q: 'A car travels 150 miles in 3 hours. At this rate, how far will it travel in 5 hours?',
        answer: '250',
        hint: '150/3 = x/5. Cross multiply: 3x = 750. x = 250 miles.'
      }
    },
    {
      id: 'exponents',
      icon: 'xⁿ',
      title: 'Exponents & Roots',
      subtitle: 'Powers and square roots',
      definition: 'An exponent tells you how many times to multiply a number by itself. A square root asks "what number times itself gives this result?"',
      formula: { label: 'Key Facts', text: 'x² = x × x\n√x = number whose square is x\nx⁰ = 1 (for any x≠0)' },
      example: {
        label: 'GED Example',
        text: '5² = 5 × 5 = 25\n√81 = 9 (because 9 × 9 = 81)\n2³ = 2 × 2 × 2 = 8\n√2 ≈ 1.414 (not a perfect square)'
      },
      practice: {
        q: 'What is √144?',
        answer: '12',
        hint: 'Ask: what times itself = 144? 12 × 12 = 144. So √144 = 12.'
      }
    },
    {
      id: 'scientific-notation',
      icon: '×10',
      title: 'Scientific Notation',
      subtitle: 'Very large and very small numbers',
      definition: 'Scientific notation writes very large or very small numbers using a power of 10. The form is a × 10ⁿ where 1 ≤ a < 10.',
      formula: { label: 'Format', text: 'a × 10ⁿ (where 1 ≤ a < 10)\nPositive n = large number\nNegative n = small number' },
      example: {
        label: 'GED Example',
        text: '3,400,000 = 3.4 × 10⁶\n0.000052 = 5.2 × 10⁻⁵\n\nTo convert: move decimal to get a number between 1 and 10. Count the moves = the exponent.'
      },
      practice: {
        q: 'Write 0.00079 in scientific notation. What is the exponent? (enter the exponent as a negative number)',
        answer: '-4',
        hint: '0.00079 = 7.9 × 10⁻⁴. Move the decimal 4 places right. Exponent = −4.'
      }
    },
    {
      id: 'algebra',
      icon: 'x',
      title: 'Basic Algebra',
      subtitle: 'Solving for x',
      definition: 'Algebra uses letters (variables) to represent unknown numbers. To "solve" means to find the value of the variable. Whatever you do to one side of the equation, do to the other side.',
      formula: { label: 'Golden Rule', text: 'Do the same thing to both sides.\nGoal: get the variable alone.' },
      example: {
        label: 'GED Example',
        text: 'Solve: 3x + 5 = 20\n\nStep 1: Subtract 5 from both sides: 3x = 15\nStep 2: Divide both sides by 3: x = 5\nCheck: 3(5) + 5 = 20 ✓'
      },
      practice: {
        q: 'Solve for x: 2x − 4 = 10',
        answer: '7',
        hint: 'Add 4 to both sides: 2x = 14. Divide by 2: x = 7. Check: 2(7) − 4 = 10 ✓'
      }
    },
    {
      id: 'geometry-area',
      icon: '□',
      title: 'Geometry: Area & Perimeter',
      subtitle: 'Rectangles, triangles, circles',
      definition: 'Perimeter is the distance around the outside of a shape. Area is the amount of space inside a shape.',
      formula: {
        label: 'Formulas',
        text: 'Rectangle: P = 2(l+w), A = l×w\nTriangle: A = ½×b×h\nCircle: C = 2πr, A = πr²\nπ ≈ 3.14159'
      },
      example: {
        label: 'GED Example',
        text: 'A room is 12 ft long and 10 ft wide. What is the area?\n\nA = l × w = 12 × 10 = 120 sq ft\n\nCircle with radius 7: A = π × 7² = 3.14159 × 49 ≈ 153.9 sq units'
      },
      practice: {
        q: 'A triangle has a base of 8 cm and a height of 5 cm. What is its area?',
        answer: '20',
        hint: 'Area = ½ × base × height = ½ × 8 × 5 = 20 cm²'
      }
    },
    {
      id: 'geometry-volume',
      icon: '□³',
      title: 'Geometry: Volume',
      subtitle: 'Boxes and cylinders',
      definition: 'Volume is the amount of space inside a 3D shape. It is measured in cubic units.',
      formula: {
        label: 'Formulas',
        text: 'Box (rectangular prism): V = l×w×h\nCylinder: V = πr²h\nCube: V = s³'
      },
      example: {
        label: 'GED Example',
        text: 'Box: 4 × 3 × 5 = 60 cubic units\n\nCylinder with r=3, h=10:\nV = π × 3² × 10 = π × 9 × 10 ≈ 282.7 cubic units'
      },
      practice: {
        q: 'A box is 6 inches long, 4 inches wide, and 3 inches tall. What is its volume?',
        answer: '72',
        hint: 'V = l × w × h = 6 × 4 × 3 = 72 cubic inches'
      }
    },
    {
      id: 'statistics',
      icon: '📊',
      title: 'Mean, Median, Mode',
      subtitle: 'Understanding data',
      definition: 'These are three ways to describe the "center" of a data set. Mean = average. Median = middle value. Mode = most frequent value.',
      formula: {
        label: 'Formulas',
        text: 'Mean: add all values ÷ count\nMedian: sort values, find middle\nMode: value that appears most'
      },
      example: {
        label: 'GED Example',
        text: 'Data: 4, 7, 7, 9, 13\n\nMean: (4+7+7+9+13) ÷ 5 = 40 ÷ 5 = 8\nMedian: middle value = 7\nMode: 7 (appears twice)'
      },
      practice: {
        q: 'Find the mean of: 10, 15, 20, 25, 30',
        answer: '20',
        hint: 'Sum = 10+15+20+25+30 = 100. Divide by 5: 100 ÷ 5 = 20.'
      }
    },
    {
      id: 'word-problems',
      icon: '📝',
      title: 'Word Problems Strategy',
      subtitle: 'Translating words to math',
      definition: 'Word problems describe a situation in words that you need to translate into a math equation. Certain keywords signal which operation to use.',
      formula: {
        label: 'Keyword Guide',
        text: 'ADD: sum, total, more than, increased by\nSUBTRACT: difference, less than, reduced, minus\nMULTIPLY: product, times, of, each\nDIVIDE: quotient, per, split, out of'
      },
      example: {
        label: 'GED Example',
        text: '"Maria earns $15 per hour. She worked 32 hours. How much did she earn?"\n\n"per" and "worked" → multiply\n15 × 32 = $480\n\n"Maria had $480 and spent $130. How much is left?"\n"left" → subtract: 480 − 130 = $350'
      },
      practice: {
        q: 'A store sold 145 items in the morning and 97 items in the afternoon. How many items were sold in all?',
        answer: '242',
        hint: '"In all" means add: 145 + 97 = 242'
      }
    },
  ];

  // ── Per-button contextual help ─────────────────────────────
  const buttonHelp = {
    digit: {
      icon: '🔢',
      title: 'Number Keys',
      body: 'Press number keys (0–9) to enter any number. You can enter whole numbers, decimals, or negative numbers.',
      example: 'Enter 3.14 by pressing 3, then the decimal point (.), then 1, then 4.',
      tip: 'GED Tip: Most GED math problems give you all the numbers you need — just read carefully to find them!'
    },
    clear: {
      icon: '🗑️',
      title: 'AC — All Clear',
      body: 'Clears everything from the display and starts fresh. Press this whenever you want to start a new calculation.',
      example: 'Made a mistake? Press AC to start over completely.',
      tip: 'GED Tip: It\'s better to clear and start fresh than to try to fix a long complicated entry.'
    },
    negate: {
      icon: '±',
      title: '+/− Toggle Positive/Negative',
      body: 'Changes the current number from positive to negative, or negative to positive. Negative numbers are less than zero.',
      example: 'Enter 5, then press +/− to get −5. Useful for temperatures below zero or bank overdrafts.',
      tip: 'GED Tip: Negative numbers appear on a number line to the LEFT of zero.'
    },
    percent: {
      icon: '%',
      title: 'Percent Key',
      body: 'Converts the current number to its decimal equivalent (divides by 100). Used to convert a percentage before calculating.',
      example: 'Enter 25, press % → get 0.25. Then multiply by a number to find 25% of it.',
      tip: 'GED Tip: "Percent" literally means "per hundred." 50% = 50/100 = 0.50.'
    },
    divide: {
      icon: '÷',
      title: 'Division',
      body: 'Divides the first number by the second. Division splits a quantity into equal parts, or finds how many times one number fits into another.',
      example: 'How many $4 sandwiches can you buy with $24?\n24 ÷ 4 = 6 sandwiches',
      tip: 'GED Tip: Division and multiplication are opposites. If 3 × 8 = 24, then 24 ÷ 3 = 8.'
    },
    multiply: {
      icon: '×',
      title: 'Multiplication',
      body: 'Multiplies two numbers together. Multiplication is repeated addition — adding the same number multiple times.',
      example: '5 × 6 = 30 (same as 5 + 5 + 5 + 5 + 5 + 5)',
      tip: 'GED Tip: Look for keywords like "times," "product," "each," and "per" — they signal multiplication.'
    },
    subtract: {
      icon: '−',
      title: 'Subtraction',
      body: 'Subtracts the second number from the first. Subtraction finds the difference between two values.',
      example: 'You had $50 and spent $18.75. How much left?\n50 − 18.75 = $31.25',
      tip: 'GED Tip: "Difference," "less than," "take away," and "decreased by" are subtraction keywords.'
    },
    add: {
      icon: '+',
      title: 'Addition',
      body: 'Adds two numbers together. Addition combines quantities to find a total.',
      example: 'You scored 85, 92, and 78 on three tests. What is the total?\n85 + 92 + 78 = 255',
      tip: 'GED Tip: "Sum," "total," "combined," "in all," and "altogether" are addition keywords.'
    },
    equals: {
      icon: '=',
      title: 'Equals — Calculate Answer',
      body: 'Calculates and displays the final answer. After pressing equals, look for the "How did I get this?" button to see step-by-step work!',
      example: 'After entering 12 × 5, press = to get 60.',
      tip: 'GED Tip: Always double-check your answer by estimating. Is the answer reasonable?'
    },
    decimal: {
      icon: '.',
      title: 'Decimal Point',
      body: 'Adds a decimal point to enter numbers like 3.5 or 0.25. The decimal separates the whole number from the fractional part.',
      example: 'To enter "three and a half," type: 3 . 5',
      tip: 'GED Tip: Money amounts always use a decimal point: $4.50 = 4 dollars and 50 cents.'
    },
    fractionEntry: {
      icon: '½',
      title: 'Enter a Fraction',
      body: 'Opens a special screen to enter fractions properly. You can enter the whole number, numerator (top), and denominator (bottom) separately.',
      example: 'To enter 2¾, click "a b/c," enter Whole: 2, Numerator: 3, Denominator: 4.',
      tip: 'GED Tip: The GED test often uses fractions. Practice entering fractions like 1/3, 2/5, and 3/4.'
    },
    simplify: {
      icon: '✂️',
      title: 'Simplify a Fraction',
      body: 'Reduces a fraction to its lowest terms by dividing both the numerator and denominator by their GCD (Greatest Common Divisor).',
      example: 'Simplify 6/8:\nGCD of 6 and 8 = 2\n6÷2 = 3, 8÷2 = 4\nSimplified: 3/4',
      tip: 'GED Tip: Fractions should always be in simplest form on the GED test unless told otherwise.'
    },
    toDecimal: {
      icon: '0.5',
      title: 'Convert Fraction to Decimal',
      body: 'Converts a fraction to a decimal by dividing the numerator by the denominator.',
      example: '3/4 → 3 ÷ 4 = 0.75\n1/3 → 1 ÷ 3 ≈ 0.333...',
      tip: 'GED Tip: Some fractions are repeating decimals (like 1/3 = 0.333...). This is normal!'
    },
    toPercentBtn: {
      icon: '%',
      title: 'Convert to Percent',
      body: 'Converts the current value to a percentage by multiplying by 100.',
      example: '0.75 → 75%\n3/4 → 0.75 → 75%',
      tip: 'GED Tip: To convert any decimal to a percent, move the decimal point two places to the right.'
    },
    percentOf: {
      icon: '%',
      title: '% of a Number',
      body: 'Calculates "what is X% of Y?" — one of the most common GED math problems. Use the formula: (percent ÷ 100) × whole.',
      example: 'What is 20% of $60?\n20 ÷ 100 = 0.20\n0.20 × 60 = $12',
      tip: 'GED Tip: Tax, discounts, and tips are all "percent of" problems in disguise!'
    },
    isOf: {
      icon: '?%',
      title: '"Is/Of" Percent Formula',
      body: 'Finds what percent one number is of another. Formula: Percent = (Part ÷ Whole) × 100',
      example: '12 is what percent of 48?\n12 ÷ 48 = 0.25\n0.25 × 100 = 25%',
      tip: 'GED Tip: "Is" = the part. "Of" = the whole. The percent is what you\'re solving for.'
    },
    percentChange: {
      icon: '↑%',
      title: 'Percent Change',
      body: 'Finds how much a value increased or decreased as a percentage. Formula: (New − Old) ÷ Old × 100',
      example: 'Price went from $40 to $50:\n(50 − 40) ÷ 40 × 100 = 25% increase',
      tip: 'GED Tip: Positive result = increase. Negative result = decrease.'
    },
    tipCalc: {
      icon: '💰',
      title: 'Tip Calculator',
      body: 'Calculates tip amount and total bill. Enter the bill amount and tip percentage — perfect for real-world math practice!',
      example: '$45 bill with 18% tip:\n18% of $45 = 0.18 × 45 = $8.10 tip\nTotal = $45 + $8.10 = $53.10',
      tip: 'GED Tip: Real-world math problems like tipping are common on the GED!'
    },
    ratio: {
      icon: '∶',
      title: 'Ratio & Proportion',
      body: 'Solves a proportion to find a missing value. If A:B = C:?, uses cross-multiplication to find the unknown.',
      example: 'Recipe needs 3 cups flour for 12 cookies.\nFor 48 cookies: 3/12 = x/48\n12x = 144, x = 12 cups',
      tip: 'GED Tip: Set up the proportion carefully. Make sure the same units are on each side.'
    },
    lcd: {
      icon: 'LCD',
      title: 'Least Common Denominator (LCD)',
      body: 'Finds the smallest number that both denominators divide into evenly. You need the LCD to add or subtract fractions with different denominators.',
      example: 'LCD of 4 and 6:\nMultiples of 4: 4, 8, 12, 16...\nMultiples of 6: 6, 12, 18...\nLCD = 12',
      tip: 'GED Tip: You MUST convert fractions to the same denominator before adding or subtracting!'
    },
    gcd: {
      icon: 'GCD',
      title: 'Greatest Common Divisor (GCD)',
      body: 'Finds the largest number that divides evenly into both numbers. Used to simplify fractions.',
      example: 'GCD of 12 and 8:\nFactors of 12: 1, 2, 3, 4, 6, 12\nFactors of 8: 1, 2, 4, 8\nGCD = 4',
      tip: 'GED Tip: Divide both numerator and denominator by the GCD to simplify a fraction.'
    },
    mixedNum: {
      icon: '1½',
      title: 'Convert to Mixed Number',
      body: 'Converts an improper fraction (where numerator > denominator) to a mixed number (whole number + proper fraction).',
      example: '7/4 → Whole: 7 ÷ 4 = 1 remainder 3 → 1 3/4',
      tip: 'GED Tip: Mixed numbers are often easier to read. 1 3/4 is clearer than 7/4.'
    },
    square: {
      icon: 'x²',
      title: 'Square a Number (x²)',
      body: 'Multiplies a number by itself. "Squaring" gives you the area of a square with that side length.',
      example: '7² = 7 × 7 = 49\nA square room 12 ft on each side: Area = 12² = 144 sq ft',
      tip: 'GED Tip: Common perfect squares to memorize: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144'
    },
    cube: {
      icon: 'x³',
      title: 'Cube a Number (x³)',
      body: 'Multiplies a number by itself three times. Cubing gives the volume of a cube.',
      example: '4³ = 4 × 4 × 4 = 64\nA cube box 3 inches per side: V = 3³ = 27 cubic inches',
      tip: 'GED Tip: Common perfect cubes: 1³=1, 2³=8, 3³=27, 4³=64, 5³=125'
    },
    power: {
      icon: 'xⁿ',
      title: 'Power / Exponent (xⁿ)',
      body: 'Raises a number to any power. Enter the base, press xⁿ, then enter the exponent, then press =.',
      example: '2⁵ = 2 × 2 × 2 × 2 × 2 = 32\nEnter: 2, press xⁿ, enter 5, press =',
      tip: 'GED Tip: Any number to the power of 0 equals 1. Any number to the power of 1 equals itself.'
    },
    sqrt: {
      icon: '√',
      title: 'Square Root (√)',
      body: 'Finds the number that, multiplied by itself, gives the original number. It\'s the opposite of squaring.',
      example: '√36 = 6 (because 6 × 6 = 36)\n√2 ≈ 1.414 (irrational — never ends)',
      tip: 'GED Tip: Perfect squares have clean square roots. Know these: √1=1, √4=2, √9=3, √16=4, √25=5, √100=10'
    },
    cubeRoot: {
      icon: '∛',
      title: 'Cube Root (∛)',
      body: 'Finds the number that, multiplied by itself 3 times, gives the original. The opposite of cubing.',
      example: '∛27 = 3 (because 3 × 3 × 3 = 27)\n∛64 = 4 (because 4 × 4 × 4 = 64)',
      tip: 'GED Tip: Cube roots are less common on the GED, but knowing perfect cubes helps!'
    },
    pi: {
      icon: 'π',
      title: 'Pi (π ≈ 3.14159)',
      body: 'Pi is the ratio of a circle\'s circumference to its diameter. It never ends and never repeats, but we usually use 3.14 or the π button for calculations.',
      example: 'Circle with radius 5:\nArea = π × 5² = π × 25 ≈ 78.54\nCircumference = 2 × π × 5 ≈ 31.42',
      tip: 'GED Tip: The GED test usually gives you π ≈ 3.14 or lets you use the π key on the calculator.'
    },
    abs: {
      icon: '|x|',
      title: 'Absolute Value |x|',
      body: 'The absolute value is the distance from zero on a number line — always positive or zero. |5| = 5 and |−5| = 5.',
      example: '|−8| = 8\n|7| = 7\n|0| = 0',
      tip: 'GED Tip: Absolute value is always non-negative. Think of it as "distance from zero."'
    },
    log: {
      icon: 'log',
      title: 'Logarithm (base 10)',
      body: 'Log base 10 answers "10 to what power = this number?" log(100) = 2 because 10² = 100.',
      example: 'log(1000) = 3 (because 10³ = 1000)\nlog(10) = 1\nlog(1) = 0',
      tip: 'GED Tip: Logarithms are less common on the GED, but may appear in science-related questions.'
    },
    ln: {
      icon: 'ln',
      title: 'Natural Log (ln)',
      body: 'ln is the logarithm with base e ≈ 2.718. Mostly used in science and advanced math.',
      example: 'ln(e) = 1\nln(1) = 0',
      tip: 'GED Tip: Natural log is rare on the GED. If you see it, you\'ll be given context.'
    },
    sin: {
      icon: 'sin',
      title: 'Sine (Trigonometry)',
      body: 'Sine is a ratio in a right triangle: the opposite side divided by the hypotenuse. Angles are in degrees here.',
      example: 'sin(30°) = 0.5\nsin(90°) = 1',
      tip: 'GED Tip: Trigonometry (sin, cos, tan) is rarely tested on the GED but may appear in geometry problems.'
    },
    cos: {
      icon: 'cos',
      title: 'Cosine (Trigonometry)',
      body: 'Cosine is the adjacent side divided by the hypotenuse in a right triangle.',
      example: 'cos(60°) = 0.5\ncos(0°) = 1',
      tip: 'GED Tip: Remember SOH-CAH-TOA: Sine = Opp/Hyp, Cosine = Adj/Hyp, Tangent = Opp/Adj'
    },
    tan: {
      icon: 'tan',
      title: 'Tangent (Trigonometry)',
      body: 'Tangent is the opposite side divided by the adjacent side in a right triangle.',
      example: 'tan(45°) = 1\ntan(0°) = 0',
      tip: 'GED Tip: SOH-CAH-TOA helps remember all three trig ratios.'
    },
    paren: {
      icon: '()',
      title: 'Parentheses ( )',
      body: 'Parentheses group parts of an expression that should be calculated first. Following PEMDAS, anything inside parentheses is calculated before anything outside.',
      example: '(3 + 4) × 2 = 7 × 2 = 14\n3 + 4 × 2 = 3 + 8 = 11\n(Different answers!)',
      tip: 'GED Tip: When in doubt about order, use parentheses to make your intention clear.'
    },
    memory: {
      icon: 'M',
      title: 'Memory (MS / MR)',
      body: 'MS (Memory Store) saves the current number. MR (Memory Recall) retrieves the saved number. Useful for multi-step calculations.',
      example: 'Step 1: Calculate 15 × 4 = 60, press MS\nStep 2: Calculate 8 × 7 = 56\nStep 3: Press MR to get 60, then add: 60 + 56 = 116',
      tip: 'GED Tip: Use memory to store an intermediate result when solving multi-step problems.'
    },
  };

  // ── Practice problem bank (larger pool, draw 3 randomly) ──
  const practiceBank = [
    {
      topic: 'Percentages', q: 'What is 15% of 200?',
      answer: '30', hint: '15% = 0.15. 0.15 × 200 = 30.'
    },
    {
      topic: 'Fractions', q: 'Add 1/3 + 1/4. Enter as a decimal rounded to 2 places.',
      answer: '0.58', hint: 'LCD = 12. 4/12 + 3/12 = 7/12 ≈ 0.583 ≈ 0.58'
    },
    {
      topic: 'Ratios', q: 'If 5 cans of soup cost $6.25, how much do 8 cans cost? ($)',
      answer: '10', hint: '5/6.25 = 8/x → 5x = 50 → x = $10'
    },
    {
      topic: 'Algebra', q: 'Solve: 5x − 3 = 22. What is x?',
      answer: '5', hint: 'Add 3: 5x = 25. Divide by 5: x = 5.'
    },
    {
      topic: 'Geometry', q: 'A rectangle is 9 cm long and 4 cm wide. What is its perimeter (cm)?',
      answer: '26', hint: 'P = 2(l + w) = 2(9 + 4) = 2(13) = 26 cm'
    },
    {
      topic: 'Geometry', q: 'Find the area of a circle with radius 5. Use π ≈ 3.14. Round to 1 decimal.',
      answer: '78.5', hint: 'A = π × r² = 3.14 × 25 = 78.5'
    },
    {
      topic: 'Statistics', q: 'Find the median of: 3, 7, 9, 14, 21',
      answer: '9', hint: 'Already sorted. Middle value (3rd of 5) = 9.'
    },
    {
      topic: 'Exponents', q: 'What is 6²?',
      answer: '36', hint: '6 × 6 = 36'
    },
    {
      topic: 'Percent change', q: 'A price went from $80 to $100. What is the percent increase?',
      answer: '25', hint: '(100−80) ÷ 80 × 100 = 20 ÷ 80 × 100 = 25%'
    },
    {
      topic: 'Decimals', q: 'What is 5/8 as a decimal?',
      answer: '0.625', hint: '5 ÷ 8 = 0.625'
    },
    {
      topic: 'Volume', q: 'A box is 5 × 4 × 3 inches. What is the volume (cubic inches)?',
      answer: '60', hint: 'V = 5 × 4 × 3 = 60 cubic inches'
    },
    {
      topic: 'Algebra', q: 'Solve: x/4 + 2 = 6. What is x?',
      answer: '16', hint: 'Subtract 2: x/4 = 4. Multiply by 4: x = 16.'
    },
    {
      topic: 'Order of Operations', q: 'Evaluate: (5 + 3)² − 4 × 3',
      answer: '52', hint: 'Parens: 5+3=8. Exponent: 8²=64. Multiply: 4×3=12. Subtract: 64−12=52.'
    },
    {
      topic: 'Word Problems', q: 'Maria earns $14.50 per hour and works 8 hours. How much does she earn? ($)',
      answer: '116', hint: '14.50 × 8 = $116.00'
    },
    {
      topic: 'Percentages', q: '36 is what percent of 90?',
      answer: '40', hint: '(36 ÷ 90) × 100 = 0.4 × 100 = 40%'
    },
  ];

  function getTopics() { return topics; }
  function getButtonHelp(key) { return buttonHelp[key] || null; }
  function getPracticeBank() { return practiceBank; }

  function getRandomProblems(n = 3) {
    const shuffled = [...practiceBank].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, n);
  }

  return { getTopics, getButtonHelp, getPracticeBank, getRandomProblems };
})();
