import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../Card';

describe('Card Component', () => {
  it('renders with default props', () => {
    render(<Card>Card content</Card>);
    const card = screen.getByText('Card content');

    expect(card).toBeInTheDocument();
    expect(card).toHaveClass(
      'rounded-lg',
      'bg-card',
      'text-card-foreground',
      'border',
      'border-border',
      'p-4'
    );
  });

  it('renders with different variants', () => {
    const { rerender } = render(<Card variant='default'>Default</Card>);
    expect(screen.getByText('Default')).toHaveClass('border', 'border-border');

    rerender(<Card variant='outlined'>Outlined</Card>);
    expect(screen.getByText('Outlined')).toHaveClass(
      'border-2',
      'border-border'
    );

    rerender(<Card variant='elevated'>Elevated</Card>);
    expect(screen.getByText('Elevated')).toHaveClass(
      'border',
      'border-border',
      'shadow-lg'
    );
  });

  it('renders with different padding options', () => {
    const { rerender } = render(<Card padding='none'>No padding</Card>);
    expect(screen.getByText('No padding')).not.toHaveClass('p-3', 'p-4', 'p-6');

    rerender(<Card padding='sm'>Small padding</Card>);
    expect(screen.getByText('Small padding')).toHaveClass('p-3');

    rerender(<Card padding='md'>Medium padding</Card>);
    expect(screen.getByText('Medium padding')).toHaveClass('p-4');

    rerender(<Card padding='lg'>Large padding</Card>);
    expect(screen.getByText('Large padding')).toHaveClass('p-6');
  });

  it('applies custom className', () => {
    render(<Card className='custom-card'>Custom</Card>);
    expect(screen.getByText('Custom')).toHaveClass('custom-card');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Card ref={ref}>Ref Card</Card>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current?.textContent).toBe('Ref Card');
  });

  it('passes through HTML div attributes', () => {
    render(
      <Card data-testid='test-card' role='region'>
        Test Card
      </Card>
    );

    const card = screen.getByTestId('test-card');
    expect(card).toHaveAttribute('role', 'region');
  });
});

describe('CardHeader Component', () => {
  it('renders with default styling', () => {
    render(<CardHeader>Header content</CardHeader>);
    const header = screen.getByText('Header content');

    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('flex', 'flex-col', 'space-y-1.5', 'pb-4');
  });

  it('applies custom className', () => {
    render(<CardHeader className='custom-header'>Custom Header</CardHeader>);
    expect(screen.getByText('Custom Header')).toHaveClass('custom-header');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<CardHeader ref={ref}>Header</CardHeader>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('CardTitle Component', () => {
  it('renders as h3 with default styling', () => {
    render(<CardTitle>Card Title</CardTitle>);
    const title = screen.getByRole('heading', { level: 3 });

    expect(title).toBeInTheDocument();
    expect(title).toHaveTextContent('Card Title');
    expect(title).toHaveClass(
      'text-lg',
      'font-semibold',
      'leading-none',
      'tracking-tight'
    );
  });

  it('applies custom className', () => {
    render(<CardTitle className='custom-title'>Custom Title</CardTitle>);
    expect(screen.getByRole('heading')).toHaveClass('custom-title');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLHeadingElement>();
    render(<CardTitle ref={ref}>Title</CardTitle>);

    expect(ref.current).toBeInstanceOf(HTMLHeadingElement);
  });
});

describe('CardDescription Component', () => {
  it('renders with default styling', () => {
    render(<CardDescription>Card description</CardDescription>);
    const description = screen.getByText('Card description');

    expect(description).toBeInTheDocument();
    expect(description).toHaveClass('text-sm', 'text-muted-foreground');
  });

  it('applies custom className', () => {
    render(
      <CardDescription className='custom-desc'>
        Custom Description
      </CardDescription>
    );
    expect(screen.getByText('Custom Description')).toHaveClass('custom-desc');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLParagraphElement>();
    render(<CardDescription ref={ref}>Description</CardDescription>);

    expect(ref.current).toBeInstanceOf(HTMLParagraphElement);
  });
});

describe('CardContent Component', () => {
  it('renders with minimal styling', () => {
    render(<CardContent>Card content</CardContent>);
    const content = screen.getByText('Card content');

    expect(content).toBeInTheDocument();
    // CardContent has minimal default classes
  });

  it('applies custom className', () => {
    render(
      <CardContent className='custom-content'>Custom Content</CardContent>
    );
    expect(screen.getByText('Custom Content')).toHaveClass('custom-content');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<CardContent ref={ref}>Content</CardContent>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('CardFooter Component', () => {
  it('renders with default styling', () => {
    render(<CardFooter>Footer content</CardFooter>);
    const footer = screen.getByText('Footer content');

    expect(footer).toBeInTheDocument();
    expect(footer).toHaveClass('flex', 'items-center', 'pt-4');
  });

  it('applies custom className', () => {
    render(<CardFooter className='custom-footer'>Custom Footer</CardFooter>);
    expect(screen.getByText('Custom Footer')).toHaveClass('custom-footer');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<CardFooter ref={ref}>Footer</CardFooter>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe('Card Composition', () => {
  it('renders complete card with all sub-components', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Test Card</CardTitle>
          <CardDescription>This is a test card</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Main content goes here</p>
        </CardContent>
        <CardFooter>
          <button>Action</button>
        </CardFooter>
      </Card>
    );

    expect(
      screen.getByRole('heading', { name: 'Test Card' })
    ).toBeInTheDocument();
    expect(screen.getByText('This is a test card')).toBeInTheDocument();
    expect(screen.getByText('Main content goes here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });
});
