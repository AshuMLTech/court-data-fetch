import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CaseSearchForm from '../../../frontend/components/CaseSearchForm';

// Mock the UI components
vi.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, disabled, type, variant, size, className }: any) => (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      type={type}
      data-variant={variant}
      data-size={size}
      className={className}
    >
      {children}
    </button>
  )
}));

vi.mock('@/components/ui/input', () => ({
  Input: ({ value, onChange, placeholder, disabled, id }: any) => (
    <input 
      id={id}
      value={value} 
      onChange={onChange} 
      placeholder={placeholder} 
      disabled={disabled}
    />
  )
}));

vi.mock('@/components/ui/label', () => ({
  Label: ({ children, htmlFor }: any) => <label htmlFor={htmlFor}>{children}</label>
}));

vi.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange, disabled }: any) => (
    <div data-testid="select" data-value={value} data-disabled={disabled}>
      {children}
    </div>
  ),
  SelectContent: ({ children }: any) => <div data-testid="select-content">{children}</div>,
  SelectItem: ({ children, value }: any) => (
    <option value={value} data-testid="select-item">{children}</option>
  ),
  SelectTrigger: ({ children }: any) => <div data-testid="select-trigger">{children}</div>,
  SelectValue: ({ placeholder }: any) => <span data-testid="select-value">{placeholder}</span>
}));

vi.mock('@/components/ui/card', () => ({
  Card: ({ children }: any) => <div data-testid="card">{children}</div>,
  CardContent: ({ children }: any) => <div data-testid="card-content">{children}</div>,
  CardHeader: ({ children }: any) => <div data-testid="card-header">{children}</div>,
  CardTitle: ({ children }: any) => <h3 data-testid="card-title">{children}</h3>
}));

vi.mock('@/components/ui/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn()
  })
}));

describe('CaseSearchForm', () => {
  const mockCaseTypes = ['W.P.(C)', 'CRL.A', 'FAO'];
  const mockOnSearch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the form with all required fields', () => {
    render(
      <CaseSearchForm 
        caseTypes={mockCaseTypes} 
        onSearch={mockOnSearch} 
        isLoading={false} 
      />
    );

    expect(screen.getByText('Case Search')).toBeInTheDocument();
    expect(screen.getByText('Case Type *')).toBeInTheDocument();
    expect(screen.getByText('Case Number *')).toBeInTheDocument();
    expect(screen.getByText('Filing Year *')).toBeInTheDocument();
  });

  it('displays search tips', () => {
    render(
      <CaseSearchForm 
        caseTypes={mockCaseTypes} 
        onSearch={mockOnSearch} 
        isLoading={false} 
      />
    );

    expect(screen.getByText('Search Tips:')).toBeInTheDocument();
    expect(screen.getByText(/Enter the exact case number/)).toBeInTheDocument();
  });

  it('displays quick test cases', () => {
    render(
      <CaseSearchForm 
        caseTypes={mockCaseTypes} 
        onSearch={mockOnSearch} 
        isLoading={false} 
      />
    );

    expect(screen.getByText('Quick Test Cases (Click to fill):')).toBeInTheDocument();
    expect(screen.getByText('W.P.(C) 123/2024')).toBeInTheDocument();
    expect(screen.getByText('CRL.A 456/2023')).toBeInTheDocument();
  });

  it('shows loading state when isLoading is true', () => {
    render(
      <CaseSearchForm 
        caseTypes={mockCaseTypes} 
        onSearch={mockOnSearch} 
        isLoading={true} 
      />
    );

    expect(screen.getByText('Searching...')).toBeInTheDocument();
  });

  it('shows search button when not loading', () => {
    render(
      <CaseSearchForm 
        caseTypes={mockCaseTypes} 
        onSearch={mockOnSearch} 
        isLoading={false} 
      />
    );

    expect(screen.getByText('Search Case')).toBeInTheDocument();
  });

  it('disables form elements when loading', () => {
    render(
      <CaseSearchForm 
        caseTypes={mockCaseTypes} 
        onSearch={mockOnSearch} 
        isLoading={true} 
      />
    );

    const selects = screen.getAllByTestId('select');
    selects.forEach(select => {
      expect(select).toHaveAttribute('data-disabled', 'true');
    });

    const input = screen.getByPlaceholderText('e.g., 123');
    expect(input).toBeDisabled();
  });
});
