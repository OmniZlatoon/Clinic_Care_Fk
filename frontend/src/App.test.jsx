import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

describe('ClinicCare application', () => {
  beforeEach(() => {
    window.__clinicCareMarkup = '<h1>ClinicCare PMS — Santé Plus Polyclinic</h1>';
    window.initializeClinicCare = vi.fn(() => {
      window.__clinicCareRender('<h1>ClinicCare PMS — Santé Plus Polyclinic</h1>');
    });
    window.disposeClinicCare = vi.fn();
  });

  afterEach(() => {
    cleanup();
    delete window.__clinicCareMarkup;
    delete window.__clinicCareRender;
    delete window.initializeClinicCare;
    delete window.disposeClinicCare;
  });

  it('initializes the ClinicCare application and renders its view', () => {
    render(<App />);

    expect(window.initializeClinicCare).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { name: /ClinicCare PMS/i })).toBeInTheDocument();
    expect(document.getElementById('toast-container')).toBeInTheDocument();
    expect(document.getElementById('overlay-root')).toBeInTheDocument();
  });

  it('disposes the demo controller when unmounted', () => {
    const { unmount } = render(<App />);
    unmount();

    expect(window.disposeClinicCare).toHaveBeenCalledOnce();
  });
});
