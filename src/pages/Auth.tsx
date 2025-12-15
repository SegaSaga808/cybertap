import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Mail, Lock, User as UserIcon, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const emailSchema = z.string().email("Invalid email address");
const passwordSchema = z.string().min(6, "Password must be at least 6 characters");

const isValidEmailFormat = (value: string) => {
  const atIndex = value.indexOf("@");
  if (atIndex <= 0) return false;

  const domainPart = value.slice(atIndex + 1);
  const domainSegments = domainPart.split(".");

  if (domainSegments.length < 2) return false;
  if (!domainSegments[0] || !domainSegments[1]) return false;

  return true;
};

const Auth = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { signIn, signUp, user } = useAuth();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
   const [loginEmailError, setLoginEmailError] = useState<string | null>(null);
   const [loginPasswordError, setLoginPasswordError] = useState<string | null>(null);

  // Signup form state
  const [signupFirstName, setSignupFirstName] = useState("");
  const [signupLastName, setSignupLastName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [signupEmailValid, setSignupEmailValid] = useState<boolean | null>(null);
  const [signupSubmitError, setSignupSubmitError] = useState<string | null>(null);

  const passwordChecks = {
    length: signupPassword.length >= 6,
    upper: /[A-Z]/.test(signupPassword),
    lower: /[a-z]/.test(signupPassword),
    number: /[0-9]/.test(signupPassword),
    symbol: /[^A-Za-z0-9]/.test(signupPassword),
  };

  const allPasswordRequirementsMet = Object.values(passwordChecks).every(Boolean);

  const passwordsMatch =
    signupPassword !== "" &&
    signupConfirmPassword !== "" &&
    signupPassword === signupConfirmPassword;

  const showPasswordMismatch =
    signupPassword !== "" &&
    signupConfirmPassword !== "" &&
    signupPassword !== signupConfirmPassword;

  // Redirect if already logged in - AuthContext will handle admin check
  useEffect(() => {
    if (user) {
      // Let AuthContext handle the redirect based on admin status
      // This prevents showing the auth page to already logged-in users
      navigate("/home");
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginEmailError(null);
    setLoginPasswordError(null);

    let hasError = false;

    if (!loginEmail.trim()) {
      setLoginEmailError("Email is required.");
      hasError = true;
    }

    if (!loginPassword.trim()) {
      setLoginPasswordError("Password is required.");
      hasError = true;
    }

    if (hasError) {
      return;
    }

    setIsLoading(true);
    
    try {
      // Validate email
      emailSchema.parse(loginEmail);
      passwordSchema.parse(loginPassword);

      const { error } = await signIn(loginEmail, loginPassword);
      
      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          toast({
            title: "Login failed",
            description: "Invalid email or password. Please try again.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Success",
          description: "Logged in successfully!",
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    setSignupSubmitError(null);

    const emailIsValid = isValidEmailFormat(signupEmail);
    const allFieldsFilled =
      signupFirstName &&
      signupLastName &&
      signupEmail &&
      signupPassword &&
      signupConfirmPassword;

    if (!allFieldsFilled || !emailIsValid || !allPasswordRequirementsMet || signupPassword !== signupConfirmPassword) {
      setSignupSubmitError(
        "Please fill in all required details and ensure your email and password meet the requirements."
      );
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Validate inputs
      emailSchema.parse(signupEmail);
      passwordSchema.parse(signupPassword);

      const { error } = await signUp(
        signupEmail, 
        signupPassword, 
        signupFirstName, 
        signupLastName
      );
      
      if (error) {
        if (error.message.includes("already registered")) {
          toast({
            title: "Account exists",
            description: "This email is already registered. Please login instead.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Signup failed",
            description: error.message,
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Success",
          description: "Account created! Please check your email to verify your account.",
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-accent/20 to-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Shield className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">CYBER-TAP</CardTitle>
          <CardDescription>{t('auth.welcome')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">{t('auth.login')}</TabsTrigger>
              <TabsTrigger value="signup">{t('auth.signup')}</TabsTrigger>
            </TabsList>

            {/* Login Form */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">{t('auth.email')}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="name@example.com"
                      className="pl-9"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginEmailError) setLoginEmailError(null);
                      }}
                      required
                    />
                  </div>
                  {loginEmailError && (
                    <p className="mt-1 text-xs text-red-500">{loginEmailError}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">{t('auth.password')}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-9 pr-9"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginPasswordError) setLoginPasswordError(null);
                      }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {loginPasswordError && (
                    <p className="mt-1 text-xs text-red-500">{loginPasswordError}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? t('auth.signingIn') : t('auth.login')}
                </Button>
              </form>
            </TabsContent>

            {/* Signup Form */}
            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstname">First Name</Label>
                    <Input
                      id="signup-firstname"
                      type="text"
                      placeholder="John"
                      value={signupFirstName}
                      onChange={(e) => {
                        setSignupFirstName(e.target.value);
                        setSignupSubmitError(null);
                      }}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-lastname">Last Name</Label>
                    <Input
                      id="signup-lastname"
                      type="text"
                      placeholder="Doe"
                      value={signupLastName}
                      onChange={(e) => {
                        setSignupLastName(e.target.value);
                        setSignupSubmitError(null);
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">{t('auth.email')}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="name@example.com"
                      className="pl-9"
                      value={signupEmail}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSignupEmail(value);
                        setSignupSubmitError(null);

                        if (!value) {
                          setSignupEmailValid(null);
                        } else {
                          setSignupEmailValid(isValidEmailFormat(value));
                        }
                      }}
                      required
                    />
                  </div>
                  {signupEmail && signupEmailValid === false && (
                    <p className="mt-1 text-xs text-red-500">
                      Please enter a valid email with '@' and a domain (e.g., gmail.com).
                    </p>
                  )}
                  {signupEmail && signupEmailValid === true && (
                    <p className="mt-1 text-xs text-green-600">Email looks good.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">{t('auth.password')}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-9 pr-9"
                      value={signupPassword}
                      onChange={(e) => {
                        setSignupPassword(e.target.value);
                        setSignupSubmitError(null);
                      }}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {signupPassword && (
                    <div className="mt-1 text-xs">
                      {allPasswordRequirementsMet ? (
                        <p className="text-green-600">Password is strong.</p>
                      ) : (
                        <ul className="space-y-1">
                          <li className={passwordChecks.length ? "text-green-600" : "text-red-500"}>
                            Minimum 6 characters
                          </li>
                          <li className={passwordChecks.upper ? "text-green-600" : "text-red-500"}>
                            At least 1 uppercase letter
                          </li>
                          <li className={passwordChecks.lower ? "text-green-600" : "text-red-500"}>
                            At least 1 lowercase letter
                          </li>
                          <li className={passwordChecks.number ? "text-green-600" : "text-red-500"}>
                            At least 1 number
                          </li>
                          <li className={passwordChecks.symbol ? "text-green-600" : "text-red-500"}>
                            At least 1 symbol
                          </li>
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-confirm">{t('auth.confirmPassword')}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-confirm"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-9"
                      value={signupConfirmPassword}
                      onChange={(e) => {
                        setSignupConfirmPassword(e.target.value);
                        setSignupSubmitError(null);
                      }}
                      required
                    />
                  </div>
                  {showPasswordMismatch && (
                    <p className="mt-1 text-xs text-red-500">Passwords do not match.</p>
                  )}
                  {passwordsMatch && (
                    <p className="mt-1 text-xs text-green-600">Passwords match.</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? t('auth.creatingAccount') : t('auth.signup')}
                </Button>
                {signupSubmitError && (
                  <p className="mt-2 text-xs text-red-500 text-center">{signupSubmitError}</p>
                )}
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center">
            <Button
              variant="link"
              onClick={() => navigate("/")}
              className="text-sm text-muted-foreground"
            >
              {t('auth.backToHome')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;