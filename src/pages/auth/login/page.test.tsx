import { screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LoginService } from '@/services/auth'
import { renderWithProviders } from '../../../utils/tests/render-with-providers'
import { useLoginPageModel } from './page-model'
import { LoginPageView } from './page-view'

const fakeLoginServiceResponse = {
  accessToken: 'fake-token',
  user: {
    id: 'aaa23-dsfsk3-df9s02',
    name: 'test',
    active: true,
    avatarPath: '',
    avatarColor: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
}

describe('<LoginPage />', () => {
  const loginServiceMock = vi.fn<LoginService>()

  beforeEach(() => {
    loginServiceMock.mockClear()
  })

  const ComponentToRender = () => {
    const props = useLoginPageModel({ loginService: loginServiceMock })
    return <LoginPageView {...props} />
  }

  // Renderiza os componentes básicos da página
  it('should render all required form elements', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    expect(screen.getByTestId('login-form')).toBeInTheDocument()
    expect(screen.getByTestId('email-input')).toBeInTheDocument()
    expect(screen.getByTestId('password-input')).toBeInTheDocument()
    expect(screen.getByTestId('submit-button')).toBeInTheDocument()
    expect(screen.getByTestId('register-link')).toBeInTheDocument()
  })

  // Valida os erros do formulário vazio
  it('should show validation errors when submitting empty form', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toHaveTextContent('Invalid email')
    expect(screen.getByTestId('password-error')).toHaveTextContent('Password must be at least 8 characters')
  })

  // Valida email inválido
  it('should show error when email is invalid', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'invalid-email@domain')
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toHaveTextContent('Invalid email')
  })

  // Valida senha fraca
  it('should show error when password is weak', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'valid@email.com')
    await userEvent.type(screen.getByTestId('password-input'), 'weak')
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('password-error')).toBeInTheDocument()
  })

  // Testa submissão com dados válidos
  it('should call login service when form is valid', async () => {
    loginServiceMock.mockImplementation(async () => fakeLoginServiceResponse)

    const validEmail = 'test@example.com'
    const validPassword = 'Test@123!'

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.type(screen.getByTestId('email-input'), validEmail)
    await userEvent.type(screen.getByTestId('password-input'), validPassword)
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(loginServiceMock).toHaveBeenCalledWith(
      {
        email: validEmail,
        password: validPassword,
      },
      expect.anything(),
    )
  })

  // Testa navegação para registro
  it('should navigate to register page when clicking sign up link', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    const registerLink = screen.getByTestId('register-link')
    expect(registerLink).toHaveAttribute('href', '/register')

    await userEvent.click(registerLink)

    expect(screen.getByTestId('location-path')).toHaveTextContent('/register')
  })

  // Testa redirecionamento após login bem sucedido
  it('should navigate to trips page after successful login', async () => {
    loginServiceMock.mockImplementation(async () => fakeLoginServiceResponse)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    // Preenche o formulário
    await userEvent.type(screen.getByTestId('email-input'), 'test@example.com')
    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')

    // Submete o formulário
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('location-path')).toHaveTextContent('/trips')
  })
})
