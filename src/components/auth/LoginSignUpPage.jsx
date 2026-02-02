import React, { useState, useRef, useEffect } from "react";
import { FaApple, FaGoogle } from "react-icons/fa";
import { SiTesla, SiTcs, SiInfosys } from "react-icons/si";
import { useNavigate } from "react-router-dom";
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserSession,
  CognitoIdToken,
  CognitoAccessToken,
  CognitoRefreshToken,
} from "amazon-cognito-identity-js";

const COGNITO_DOMAIN = "ap-south-1x8dtvzk9h.auth.ap-south-1.amazoncognito.com";
const CLIENT_ID = "70sk2pmn2orrjtck89thg6ogqu";
const REDIRECT_URI = window.location.origin + "/auth";
const TOKEN_ENDPOINT = `https://${COGNITO_DOMAIN}/oauth2/token`;

const poolData = {
  UserPoolId: "ap-south-1_X8dTvZK9H",
  ClientId: CLIENT_ID,
};

const userPool = new CognitoUserPool(poolData);

const Login = () => {
  const navigate = useNavigate();
  
  // Current page state
  const [currentPage, setCurrentPage] = useState("login");
  
  // Form data for different pages
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    captcha: "",
  });
  
  const [signupData, setSignupData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  
  const [verifyData, setVerifyData] = useState({
    confirmationCode: "",
  });
  
  const [resetData, setResetData] = useState({
    email: "",
    confirmationCode: "",
    newPassword: "",
  });

  // Error states
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [captchaCode, setCaptchaCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shake, setShake] = useState(false);
  const [isProcessingSSO, setIsProcessingSSO] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isPasswordResetSent, setIsPasswordResetSent] = useState(false);

  // Dynamic content
  const [dynamicText, setDynamicText] = useState("");
  const [dynamicLogo, setDynamicLogo] = useState(null);
  const [dynamicImage, setDynamicImage] = useState("");

  // Refs
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const captchaRef = useRef(null);

  const dynamicTexts = [
    "sysmind",
    "Consysmind", 
    "Rabinnson",
    "Tesla",
    "Dettol",
    "Workforce",
    "Citi",
    "Prabulu",
  ];

  const companyLogos = [
    { icon: <SiTcs className="w-full h-full text-[#0047ab]" />, name: "TCS" },
    { icon: <FaApple className="w-full h-full text-black" />, name: "Apple" },
    {
      icon: <FaGoogle className="w-full h-full text-[#4285f4]" />,
      name: "Google",
    },
    {
      icon: <SiTesla className="w-full h-full text-[#cc0000]" />,
      name: "Tesla",
    },
    {
      icon: <SiInfosys className="w-full h-full text-[#007cc3]" />,
      name: "Infosys",
    },
  ];

  const dynamicImages = [
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2069&q=80",
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2070&q=80",
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=2070&q=80",
    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=2070&q=80",
  ];

  // Utility function to store user data in localStorage
  const storeUserData = (email, username = null, session = null) => {
    if (email) {
      localStorage.setItem('userEmail', email);
    }
    
    if (session) {
      localStorage.setItem('authTokens', JSON.stringify({
        idToken: session.getIdToken().getJwtToken(),
        accessToken: session.getAccessToken().getJwtToken(),
        refreshToken: session.getRefreshToken().getToken(),
      }));
    }
    
  };

  // Function to check for existing sessions and extract email
  const checkExistingSession = () => {
    const currentUser = userPool.getCurrentUser();
    if (currentUser) {
      currentUser.getSession((err, session) => {
        if (err) {
          console.log('No valid session');
          return;
        }
        if (session && session.isValid()) {
          const email = session.getIdToken().payload.email;
          const username = session.getIdToken().payload['cognito:username'];
          if (email) {
            storeUserData(email, username, session);
          }
        }
      });
    }
  };

  useEffect(() => {
    generateCaptcha();
    const stop = startDynamicContent();
    checkForSSO();
    checkExistingSession(); // Check for existing session
    return stop;
  }, []);

  const checkForSSO = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    const state = urlParams.get("state");

    if (code && state) {
      const storedState = sessionStorage.getItem("oauth_state");
      const codeVerifier = sessionStorage.getItem("pkce_code_verifier");

      if (!storedState || !codeVerifier) {
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );
        return;
      }

      setIsProcessingSSO(true);
      setIsLoading(true);
      try {
        await exchangeCodeForTokens(code, state);
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );
        navigate("/upload");
      } catch (err) {
        console.error("SSO error:", err);
        if (err.message === "Invalid state parameter") {
          setError(
            "Your login session has expired. Please try signing in again."
          );
        } else {
          setError(err.message || "SSO login failed. Please try again.");
        }
      } finally {
        setIsProcessingSSO(false);
        setIsLoading(false);
      }
    }
  };

  const exchangeCodeForTokens = async (code, stateParam) => {
    try {
      const storedState = sessionStorage.getItem("oauth_state");
      const codeVerifier = sessionStorage.getItem("pkce_code_verifier");

      if (stateParam !== storedState) {
        throw new Error("Invalid state parameter");
      }

      const formData = new URLSearchParams();
      formData.append("grant_type", "authorization_code");
      formData.append("client_id", CLIENT_ID);
      formData.append("code", code);
      formData.append("redirect_uri", REDIRECT_URI);
      formData.append("code_verifier", codeVerifier);

      const response = await fetch(TOKEN_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Token exchange failed: ${response.status} - ${errorText}`
        );
      }

      const data = await response.json();

      if (data.id_token) {
        const base64Url = data.id_token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const payload = JSON.parse(atob(base64));
        const username = payload["cognito:username"] || payload.sub;
        
        // Extract and store email from Google SSO
        const email = payload.email;
        if (email) {
          storeUserData(email, username);
        }

        const session = new CognitoUserSession({
          IdToken: new CognitoIdToken({ IdToken: data.id_token }),
          AccessToken: new CognitoAccessToken({
            AccessToken: data.access_token,
          }),
          RefreshToken: new CognitoRefreshToken({
            RefreshToken: data.refresh_token,
          }),
        });

        const user = new CognitoUser({
          Username: username,
          Pool: userPool,
        });
        user.setSignInUserSession(session);

        // Store complete session data
        if (email) {
          storeUserData(email, username, session);
        }

        return true;
      } else {
        throw new Error("Failed to get tokens from Cognito");
      }
    } catch (err) {
      throw err;
    } finally {
      sessionStorage.removeItem("pkce_code_verifier");
      sessionStorage.removeItem("oauth_state");
    }
  };

  const startDynamicContent = () => {
    let textIndex = 0;
    let logoIndex = 0;
    let imageIndex = 0;

    setDynamicText(dynamicTexts[textIndex]);
    setDynamicLogo(companyLogos[logoIndex].icon);
    setDynamicImage(dynamicImages[imageIndex]);

    const textInterval = setInterval(() => {
      textIndex = (textIndex + 1) % dynamicTexts.length;
      setDynamicText(dynamicTexts[textIndex]);
    }, 3000);

    const logoInterval = setInterval(() => {
      logoIndex = (logoIndex + 1) % companyLogos.length;
      setDynamicLogo(companyLogos[logoIndex].icon);
    }, 2500);

    const imageInterval = setInterval(() => {
      imageIndex = (imageIndex + 1) % dynamicImages.length;
      setDynamicImage(dynamicImages[imageIndex]);
    }, 4000);

    return () => {
      clearInterval(textInterval);
      clearInterval(logoInterval);
      clearInterval(imageInterval);
    };
  };

  const loginWithGoogle = () => {
    const state = Math.random().toString(36).substring(2, 15);
    const codeVerifier =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);

    sessionStorage.setItem("pkce_code_verifier", codeVerifier);
    sessionStorage.setItem("oauth_state", state);

    const requiredScopes = [
      "openid",
      "email",
      "profile",
      "aws.cognito.signin.user.admin",
    ].join("+");

    const googleLoginUrl = `https://${COGNITO_DOMAIN}/oauth2/authorize?identity_provider=Google&response_type=code&client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(
      REDIRECT_URI
    )}&scope=${requiredScopes}&state=${state}&prompt=select_account`;

    window.location.href = googleLoginUrl;
  };

  const GoogleSSOButton = () => (
    <button
      type="button"
      onClick={loginWithGoogle}
      disabled={isSubmitting || isProcessingSSO}
      className="w-full h-11 md:h-12 mt-4 rounded-md border border-gray-300 bg-white text-gray-700 font-semibold text-[15px] transition-all duration-300 hover:bg-gray-50 hover:-translate-y-[2px] hover:shadow-md active:translate-y-0 flex items-center justify-center gap-3"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path
          fill="#EA4335"
          d="M5.26620003,9.76452941 C6.19878754,6.93863203 8.85444915,4.90909091 12,4.90909091 C13.6909091,4.90909091 15.2181818,5.50909091 16.4181818,6.49090909 L19.9090909,3 C17.7818182,1.14545455 15.0545455,0 12,0 C7.27006974,0 3.1977497,2.69829785 1.23999023,6.65002441 L5.26620003,9.76452941 Z"
        />
        <path
          fill="#34A853"
          d="M16.0407269,18.0125889 C14.9509167,18.7163016 13.5660892,19.0909091 12,19.0909091 C8.86648613,19.0909091 6.21911939,17.076871 5.27698177,14.2678769 L1.23746264,17.3349879 C3.19279051,21.2936293 7.26500293,24 12,24 C14.9328362,24 17.7353462,22.9573905 19.834192,20.9995801 L16.0407269,18.0125889 Z"
        />
        <path
          fill="#4A90E2"
          d="M19.834192,20.9995801 C22.0291676,18.9520994 23.4545455,15.903663 23.4545455,12 C23.4545455,11.2909091 23.3454545,10.5272727 23.1818182,9.81818182 L12,9.81818182 L12,14.4545455 L18.4363636,14.4545455 C18.1187732,16.013626 17.2662994,17.2212117 16.0407269,18.0125889 L19.834192,20.9995801 Z"
        />
        <path
          fill="#FBBC05"
          d="M5.27698177,14.2678769 C5.03832634,13.556323 4.90909091,12.7937589 4.90909091,12 C4.90909091,11.2182781 5.03443647,10.4668121 5.26620003,9.76452941 L1.23999023,6.65002441 C0.43658717,8.26043162 0,10.0753848 0,12 C0,13.9195484 0.444780743,15.7301709 1.23746264,17.3349879 L5.27698177,14.2678769 Z"
        />
      </svg>
      {isProcessingSSO ? "Processing..." : "Continue with Google"}
    </button>
  );

  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 5; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    setCaptchaCode(out);
    setLoginData((p) => ({ ...p, captcha: "" }));
    setErrors((p) => ({ ...p, captcha: "" }));
  };

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Please enter a valid username or work email address.";
    if (!emailRegex.test(email)) return "Please enter a valid email address.";
    return "";
  };

  const validatePassword = (password) => {
    if (!password) return "Please enter your password.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    return "";
  };

  const validateSignupPassword = (password) => {
    if (!password) return "Please enter your password.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return "Password must contain uppercase, lowercase, and number.";
    }
    return "";
  };

  const validateConfirmPassword = (password, confirmPassword) => {
    if (!confirmPassword) return "Please confirm your password.";
    if (password !== confirmPassword) return "Passwords do not match.";
    return "";
  };

  const validateCaptcha = (captcha) => {
    if (!captcha) return "Please enter the captcha.";
    if (captcha !== captcha.toUpperCase()) return "Captcha must be uppercase ";
    if (captcha.toUpperCase() !== captchaCode) return "Captcha does not match.";
    return "";
  };

  const validateConfirmationCode = (code) => {
    if (!code) return "Please enter the verification code.";
    if (code.length !== 6) return "Verification code must be 6 digits.";
    return "";
  };

  // Handle form data changes
  const handleLoginChange = (field, value) => {
    setLoginData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const handleSignupChange = (field, value) => {
    setSignupData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const handleVerifyChange = (field, value) => {
    setVerifyData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const handleResetChange = (field, value) => {
    setResetData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  // Authentication functions
  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    const emailError = validateEmail(loginData.email);
    const passwordError = validatePassword(loginData.password);
    const captchaError = validateCaptcha(loginData.captcha);

    const newErrors = {
      email: emailError,
      password: passwordError,
      captcha: captchaError,
    };
    setErrors(newErrors);
    setTouched({ email: true, password: true, captcha: true });

    if (emailError || passwordError || captchaError) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const authenticationData = {
        Username: loginData.email,
        Password: loginData.password,
      };

      const authenticationDetails = new AuthenticationDetails(authenticationData);
      const cognitoUser = new CognitoUser({
        Username: loginData.email,
        Pool: userPool,
      });

      const session = await new Promise((resolve, reject) => {
        cognitoUser.authenticateUser(authenticationDetails, {
          onSuccess: (session) => {
            // Extract email from session and store in localStorage
            const email = session.getIdToken().payload.email || loginData.email;
            const username = session.getIdToken().payload['cognito:username'];
            storeUserData(email, username, session);
            resolve(session);
          },
          onFailure: (err) => {
            reject(err);
          },
        });
      });

      navigate("/upload");
    } catch (err) {
      console.error("Login failed:", err);
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();

    const emailError = validateEmail(signupData.email);
    const passwordError = validateSignupPassword(signupData.password);
    const confirmPasswordError = validateConfirmPassword(signupData.password, signupData.confirmPassword);

    const newErrors = {
      email: emailError,
      password: passwordError,
      confirmPassword: confirmPasswordError,
    };
    setErrors(newErrors);

    if (emailError || passwordError || confirmPasswordError) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const attributeList = [
        { Name: "email", Value: signupData.email },
      ];

      await new Promise((resolve, reject) => {
        userPool.signUp(
          signupData.email,
          signupData.password,
          attributeList,
          null,
          (err, result) => {
            if (err) {
              reject(err);
            } else {
              resolve(result);
            }
          }
        );
      });

      setSuccess("Account created! Please check your email for verification.");
      setCurrentPage("verifyEmail");
    } catch (err) {
      console.error("Signup failed:", err);
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyEmailSubmit = async (e) => {
    e.preventDefault();

    const codeError = validateConfirmationCode(verifyData.confirmationCode);
    setErrors({ confirmationCode: codeError });

    if (codeError) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const cognitoUser = new CognitoUser({
        Username: signupData.email,
        Pool: userPool,
      });

      await new Promise((resolve, reject) => {
        cognitoUser.confirmRegistration(verifyData.confirmationCode, true, (err, result) => {
          if (err) {
            reject(err);
          } else {
            resolve(result);
          }
        });
      });

      setSuccess("Email verified successfully! You can now login.");
      setTimeout(() => {
        setCurrentPage("login");
        setSuccess(null);
      }, 2000);
    } catch (err) {
      console.error("Verification failed:", err);
      setError(err.message || "Verification failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();

    const emailError = validateEmail(resetData.email);
    setErrors({ email: emailError });

    if (emailError) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const cognitoUser = new CognitoUser({
        Username: resetData.email,
        Pool: userPool,
      });

      await new Promise((resolve, reject) => {
        cognitoUser.forgotPassword({
          onSuccess: (data) => {
            resolve(data);
          },
          onFailure: (err) => {
            reject(err);
          },
        });
      });

      setSuccess("Password reset code sent to your email!");
      setIsPasswordResetSent(true);
      setCurrentPage("resetPassword");
    } catch (err) {
      console.error("Password reset failed:", err);
      setError(err.message || "Failed to send reset code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();

    const codeError = validateConfirmationCode(resetData.confirmationCode);
    const passwordError = validateSignupPassword(resetData.newPassword);

    const newErrors = {
      confirmationCode: codeError,
      newPassword: passwordError,
    };
    setErrors(newErrors);

    if (codeError || passwordError) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const cognitoUser = new CognitoUser({
        Username: resetData.email,
        Pool: userPool,
      });

      await new Promise((resolve, reject) => {
        cognitoUser.confirmPassword(resetData.confirmationCode, resetData.newPassword, {
          onSuccess: () => {
            resolve();
          },
          onFailure: (err) => {
            reject(err);
          },
        });
      });

      setSuccess("Password reset successfully! You can now login.");
      setTimeout(() => {
        setCurrentPage("login");
        setSuccess(null);
      }, 1500);
    } catch (err) {
      console.error("Password reset failed:", err);
      setError(err.message || "Password reset failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendVerificationCode = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const cognitoUser = new CognitoUser({
        Username: signupData.email,
        Pool: userPool,
      });

      await new Promise((resolve, reject) => {
        cognitoUser.resendConfirmationCode((err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        });
      });

      setSuccess("New verification code sent!");
    } catch (err) {
      console.error("Resend failed:", err);
      setError(err.message || "Failed to resend code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStateClasses = (field, formData) => {
    const base =
      "w-full h-[48px] px-[12px] py-[10px] md:h-[52px] md:px-[14px] md:py-[12px] border rounded-md text-[14px] outline-none bg-white transition-all duration-300";
    const touchedField = touched[field];
    const hasError = !!errors[field];
    const hasValue = !!formData[field];
    
    if (touchedField && hasError)
      return `${base} border-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.15)] focus:shadow-[0_0_0_3px_rgba(239,68,68,0.25)] focus:border-red-500`;
    if (touchedField && !hasError && hasValue)
      return `${base} border-emerald-500 focus:border-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]`;
    return `${base} border-gray-200 focus:border-[#516cc6] focus:shadow-[0_0_0_3px_rgba(81,108,198,0.15)]`;
  };

  const renderPageTitle = () => {
    switch (currentPage) {
      case "signup":
        return "Create Account";
      case "verifyEmail":
        return "Verify Your Email";
      case "forgotPassword":
        return "Reset Password";
      case "resetPassword":
        return "Set New Password";
      default:
        return "Login to";
    }
  };

  const renderPageSubtitle = () => {
    switch (currentPage) {
      case "signup":
        return "Get started with your free account";
      case "verifyEmail":
        return `We sent a verification code to ${signupData.email}`;
      case "forgotPassword":
        return "Enter your email to receive a reset code";
      case "resetPassword":
        return `Enter the code sent to ${resetData.email} and your new password`;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row md:items-start md:justify-end md:-mt-[70px] md:-ml-10 md:w-[115%] px-2 sm:px-4 pt-6 pb-10 overflow-hidden">
      {/* Loading Overlay */}
      {(isLoading || isProcessingSSO) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-700">
              {isProcessingSSO ? "Signing in with Google..." : "Processing..."}
            </p>
          </div>
        </div>
      )}

      {/* Error Messages */}
      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50 max-w-md">
          {error}
          <button
            onClick={() => setError(null)}
            className="float-right font-bold ml-4"
          >
            ×
          </button>
        </div>
      )}

      {/* Success Messages */}
      {success && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded z-50 max-w-md">
          {success}
          <button
            onClick={() => setSuccess(null)}
            className="float-right font-bold ml-4"
          >
            ×
          </button>
        </div>
      )}

      {/* Left side - Dynamic content */}
      <div className="hidden md:flex flex-1 md:flex-[2] flex-col bg-[#f8f9fa]">
        <div className="flex justify-start items-center py-8 px-4 md:py-12 md:px-8 bg-white border-b border-[#e9ecef] min-h-[150px] md:min-h-[200px]">
          <div className="text-4xl md:text-6xl text-[#333] flex items-center justify-center animate-[float_3s_ease-in-out_infinite] md:-mx-12">
            {dynamicLogo}
          </div>
        </div>

        <div
          className="flex flex-1 bg-cover bg-center bg-no-repeat relative items-center justify-center min-h-[500px] -mt-16 -ml-32"
          style={{ backgroundImage: `url(${dynamicImage})` }}
        >
          <div className="text-center text-white bg-black/60 px-12 py-8 rounded-lg">
            <h2 className="text-[2.5rem] font-semibold mb-4">Welcome</h2>
            <p className="text-[1.2rem] opacity-90 m-0">
              Glad you&apos;re here!
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Forms */}
      <div className="w-full md:flex-[1] flex justify-center items-center p-2 sm:p-4 md:p-8 bg-white relative mt-7">
        {/* Dynamic Logo top right desktop */}
        <div className="hidden md:flex absolute top-8 right-8 w-[160px] h-[42px] items-center justify-end font-semibold text-[14px] gap-3">
          <div className="text-[2rem] transition-all duration-500 animate-[float_3s_ease-in-out_infinite] flex items-center justify-center">
            {dynamicLogo}
          </div>
        </div>

        <main
          aria-label="Authentication"
          className={`w-full max-w-[500px] mx-auto ${
            shake ? "animate-[shake_0.5s_ease-in-out]" : ""
          }`}
        >
          {/* Mobile Logo */}
          <div className="md:hidden w-full flex justify-center mb-4">
            <div className="w-[120px] h-[32px] flex items-center justify-center font-semibold text-[14px]">
              <div className="text-[1.5rem] transition-all duration-500 animate-[float_3s_ease-in-out_infinite]">
                {dynamicLogo}
              </div>
            </div>
          </div>

          <section className="mt-1 p-3 sm:p-4 md:p-6 bg-white rounded-xl shadow-none">
            <h1 className="m-0 mb-1 text-[18px] sm:text-[20px] md:text-[22px] font-bold text-[#111827] flex items-center justify-center md:justify-start flex-wrap text-center md:text-left">
              {renderPageTitle()}
              {currentPage === "login" && (
                <span
                  className="ml-[6px] font-semibold bg-clip-text text-transparent"
                  style={{
                    backgroundImage: "linear-gradient(45deg,#1f6fd8,#3aa655)",
                  }}
                >
                  {dynamicText}
                </span>
              )}
            </h1>

            {renderPageSubtitle() && (
              <p className="text-[14px] text-gray-600 mb-4 text-center md:text-left">
                {renderPageSubtitle()}
              </p>
            )}

            {/* Login Form */}
            {currentPage === "login" && (
              <form onSubmit={handleLoginSubmit} noValidate>
                {/* Email */}
                <div className="mt-3">
                  <input
                    ref={emailRef}
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    value={loginData.email}
                    onChange={(e) => handleLoginChange("email", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, email: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("email", loginData)}
                  />
                  <div
                    className={`mt-[6px] text-[12px] text-left text-red-500 transition-all duration-300 transform ${
                      errors.email
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.email}
                  </div>
                </div>

                {/* Password */}
                <div className="mt-3">
                  <input
                    ref={passwordRef}
                    type="password"
                    placeholder="Password"
                    aria-label="Password"
                    value={loginData.password}
                    onChange={(e) => handleLoginChange("password", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, password: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("password", loginData)}
                  />
                  <div
                    className={`mt-[6px] text-left text-[12px] text-red-500 transition-all duration-300 transform ${
                      errors.password
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.password}
                  </div>
                </div>

                {/* Captcha */}
                <div className="mt-3">
                  <div className="flex flex-col gap-2 sm:gap-3 md:flex-row md:items-center md:gap-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="flex h-[48px] md:h-[52px] min-w-[100px] sm:min-w-[110px] border border-gray-200 rounded-md items-center justify-center bg-white font-mono text-[18px] sm:text-[20px] md:text-[24px] tracking-[2px] text-[#3aa655] select-none font-bold transition-transform duration-300 hover:scale-[1.05]">
                        {captchaCode}
                      </div>

                      <button
                        className="flex-none w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 bg-white transition-all duration-300 hover:bg-gray-100 hover:text-gray-700 hover:rotate-90 active:rotate-180 disabled:opacity-50 disabled:cursor-not-allowed disabled:rotate-0"
                        type="button"
                        title="Refresh captcha"
                        aria-label="Refresh captcha"
                        onClick={generateCaptcha}
                        disabled={isSubmitting}
                      >
                        <span className="text-base">⟳</span>
                      </button>
                    </div>

                    <div className="flex-1">
                      <input
                        ref={captchaRef}
                        type="text"
                        placeholder="Captcha"
                        aria-label="Captcha"
                        value={loginData.captcha}
                        onChange={(e) => handleLoginChange("captcha", e.target.value)}
                        onBlur={() => setTouched(p => ({ ...p, captcha: true }))}
                        disabled={isSubmitting}
                        className={inputStateClasses("captcha", loginData)}
                      />
                    </div>
                  </div>
                  <div
                    className={`mt-[6px] text-end text-[12px] text-red-500 transition-all duration-300 transform ${
                      errors.captcha
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.captcha}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`relative w-full h-11 md:h-12 mt-4 rounded-md text-white font-semibold text-[15px] transition-all duration-300 ${
                    isSubmitting
                      ? "bg-[#1f6fd8] opacity-70 cursor-not-allowed"
                      : "bg-[#1f6fd8] hover:bg-[#195db4] hover:-translate-y-[2px] hover:shadow-[0_4px_12px_rgba(31,111,216,0.3)] active:translate-y-0"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center">
                      <span className="w-4 h-4 mr-2 border-2 border-transparent border-t-white rounded-full animate-spin" />
                      Logging in...
                    </span>
                  ) : (
                    "Login"
                  )}
                </button>

                {/* Google SSO Button */}
                <div className="mt-4">
                  <div className="relative flex items-center">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink mx-4 text-gray-400 text-sm">
                      OR
                    </span>
                    <div className="flex-grow border-t border-gray-200"></div>
                  </div>
                  <GoogleSSOButton />
                </div>

                {/* Navigation Links */}
                <div className="mt-3 text-[14px] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCurrentPage("forgotPassword")}
                    className="text-[#2563eb] hover:underline hover:text-[#195db4]"
                  >
                    Forgot password?
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage("signup")}
                    className="text-[#2563eb] hover:underline hover:text-[#195db4]"
                  >
                    Create account
                  </button>
                </div>
              </form>
            )}

            {/* Signup Form */}
            {currentPage === "signup" && (
              <form onSubmit={handleSignupSubmit} noValidate>
                {/* Email */}
                <div className="mt-3">
                  <input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    value={signupData.email}
                    onChange={(e) => handleSignupChange("email", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, email: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("email", signupData)}
                  />
                  <div
                    className={`mt-[6px] text-[12px] text-left text-red-500 transition-all duration-300 transform ${
                      errors.email
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.email}
                  </div>
                </div>

                {/* Password */}
                <div className="mt-3">
                  <input
                    type="password"
                    placeholder="Password"
                    aria-label="Password"
                    value={signupData.password}
                    onChange={(e) => handleSignupChange("password", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, password: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("password", signupData)}
                  />
                  <div
                    className={`mt-[6px] text-left text-[12px] text-red-500 transition-all duration-300 transform ${
                      errors.password
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.password}
                  </div>
                  <div className="mt-1 text-[12px] text-gray-500">
                    Use 8 or more characters with a mix of letters, numbers & symbols
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="mt-3">
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    aria-label="Confirm Password"
                    value={signupData.confirmPassword}
                    onChange={(e) => handleSignupChange("confirmPassword", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, confirmPassword: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("confirmPassword", signupData)}
                  />
                  <div
                    className={`mt-[6px] text-left text-[12px] text-red-500 transition-all duration-300 transform ${
                      errors.confirmPassword
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.confirmPassword}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`relative w-full h-11 md:h-12 mt-4 rounded-md text-white font-semibold text-[15px] transition-all duration-300 ${
                    isSubmitting
                      ? "bg-[#1f6fd8] opacity-70 cursor-not-allowed"
                      : "bg-[#1f6fd8] hover:bg-[#195db4] hover:-translate-y-[2px] hover:shadow-[0_4px_12px_rgba(31,111,216,0.3)] active:translate-y-0"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center">
                      <span className="w-4 h-4 mr-2 border-2 border-transparent border-t-white rounded-full animate-spin" />
                      Creating Account...
                    </span>
                  ) : (
                    "Sign Up"
                  )}
                </button>

                {/* Google SSO Button */}
                <div className="mt-4">
                  <div className="relative flex items-center">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink mx-4 text-gray-400 text-sm">
                      OR
                    </span>
                    <div className="flex-grow border-t border-gray-200"></div>
                  </div>
                  <GoogleSSOButton />
                </div>

                {/* Navigation Links */}
                <div className="mt-3 text-[14px] text-center">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setCurrentPage("login")}
                    className="text-[#2563eb] hover:underline hover:text-[#195db4]"
                  >
                    Sign in
                  </button>
                </div>
              </form>
            )}

            {/* Email Verification Form */}
            {currentPage === "verifyEmail" && (
              <form onSubmit={handleVerifyEmailSubmit} noValidate>
                <div className="mt-3">
                  <input
                    type="text"
                    placeholder="Enter 6-digit code"
                    aria-label="Verification Code"
                    value={verifyData.confirmationCode}
                    onChange={(e) => handleVerifyChange("confirmationCode", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, confirmationCode: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("confirmationCode", verifyData)}
                  />
                  <div
                    className={`mt-[6px] text-[12px] text-left text-red-500 transition-all duration-300 transform ${
                      errors.confirmationCode
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.confirmationCode}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`relative w-full h-11 md:h-12 mt-4 rounded-md text-white font-semibold text-[15px] transition-all duration-300 ${
                    isSubmitting
                      ? "bg-[#1f6fd8] opacity-70 cursor-not-allowed"
                      : "bg-[#1f6fd8] hover:bg-[#195db4] hover:-translate-y-[2px] hover:shadow-[0_4px_12px_rgba(31,111,216,0.3)] active:translate-y-0"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center">
                      <span className="w-4 h-4 mr-2 border-2 border-transparent border-t-white rounded-full animate-spin" />
                      Verifying...
                    </span>
                  ) : (
                    "Verify Email"
                  )}
                </button>

                <div className="mt-3 text-[14px] text-center">
                  Didn't receive a code?{" "}
                  <button
                    type="button"
                    onClick={resendVerificationCode}
                    disabled={isSubmitting}
                    className="text-[#2563eb] hover:underline hover:text-[#195db4]"
                  >
                    Resend code
                  </button>
                </div>
              </form>
            )}

            {/* Forgot Password Form */}
            {currentPage === "forgotPassword" && (
              <form onSubmit={handleForgotPasswordSubmit} noValidate>
                <div className="mt-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    aria-label="Email"
                    value={resetData.email}
                    onChange={(e) => handleResetChange("email", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, email: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("email", resetData)}
                  />
                  <div
                    className={`mt-[6px] text-[12px] text-left text-red-500 transition-all duration-300 transform ${
                      errors.email
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.email}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`relative w-full h-11 md:h-12 mt-4 rounded-md text-white font-semibold text-[15px] transition-all duration-300 ${
                    isSubmitting
                      ? "bg-[#1f6fd8] opacity-70 cursor-not-allowed"
                      : "bg-[#1f6fd8] hover:bg-[#195db4] hover:-translate-y-[2px] hover:shadow-[0_4px_12px_rgba(31,111,216,0.3)] active:translate-y-0"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center">
                      <span className="w-4 h-4 mr-2 border-2 border-transparent border-t-white rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    "Send Reset Code"
                  )}
                </button>

                <div className="mt-3 text-[14px] text-center">
                  Remember your password?{" "}
                  <button
                    type="button"
                    onClick={() => setCurrentPage("login")}
                    className="text-[#2563eb] hover:underline hover:text-[#195db4]"
                  >
                    Sign in
                  </button>
                </div>
              </form>
            )}

            {/* Reset Password Form */}
            {currentPage === "resetPassword" && (
              <form onSubmit={handleResetPasswordSubmit} noValidate>
                <div className="mt-3">
                  <input
                    type="text"
                    placeholder="Enter 6-digit code"
                    aria-label="Verification Code"
                    value={resetData.confirmationCode}
                    onChange={(e) => handleResetChange("confirmationCode", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, confirmationCode: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("confirmationCode", resetData)}
                  />
                  <div
                    className={`mt-[6px] text-[12px] text-left text-red-500 transition-all duration-300 transform ${
                      errors.confirmationCode
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.confirmationCode}
                  </div>
                </div>

                <div className="mt-3">
                  <input
                    type="password"
                    placeholder="Create a new password"
                    aria-label="New Password"
                    value={resetData.newPassword}
                    onChange={(e) => handleResetChange("newPassword", e.target.value)}
                    onBlur={() => setTouched(p => ({ ...p, newPassword: true }))}
                    disabled={isSubmitting}
                    className={inputStateClasses("newPassword", resetData)}
                  />
                  <div
                    className={`mt-[6px] text-left text-[12px] text-red-500 transition-all duration-300 transform ${
                      errors.newPassword
                        ? "opacity-100 translate-y-0 h-auto"
                        : "opacity-0 -translate-y-1 h-0"
                    }`}
                  >
                    {errors.newPassword}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`relative w-full h-11 md:h-12 mt-4 rounded-md text-white font-semibold text-[15px] transition-all duration-300 ${
                    isSubmitting
                      ? "bg-[#1f6fd8] opacity-70 cursor-not-allowed"
                      : "bg-[#1f6fd8] hover:bg-[#195db4] hover:-translate-y-[2px] hover:shadow-[0_4px_12px_rgba(31,111,216,0.3)] active:translate-y-0"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center">
                      <span className="w-4 h-4 mr-2 border-2 border-transparent border-t-white rounded-full animate-spin" />
                      Resetting...
                    </span>
                  ) : (
                    "Reset Password"
                  )}
                </button>
              </form>
            )}

            <p className="mt-5 mb-3 text-[13px] text-[#4b5563] leading-[1.45] text-center">
              Any queries or help write to Bluecats@rabinnson.in
            </p>

            {/* App Store Links */}
            <div className="flex justify-center gap-2 sm:gap-3 mt-3 flex-wrap">
              <a
                href="https://apps.apple.com/app/your-app-id"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                  alt="Download on the App Store"
                  className="h-[38px] sm:h-[40px] md:h-[50px] w-auto transition-transform duration-200"
                />
              </a>

              <a
                href="https://play.google.com/store/apps/details?id=your.app.id"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                  alt="Get it on Google Play"
                  className="h-[38px] sm:h-[40px] md:h-[50px] w-auto transition-transform duration-200"
                />
              </a>
            </div>

            {/* Terms and Privacy */}
            <div className="mt-5 flex items-center justify-start gap-3">
              <div className="hidden md:flex w-[40px] h-[40px] items-center justify-center">
                <div className="text-[1.8rem] transition-all duration-500 animate-[float_3s_ease-in-out_infinite]">
                  {dynamicLogo}
                </div>
              </div>

              <p className="text-[12px] text-[#6b7280] text-left flex-1">
                By logging in, you agree to{" "}
                <a
                  href="#"
                  className="text-[#2563eb] hover:underline hover:text-[#195db4]"
                >
                  Terms of Use
                </a>{" "}
                and{" "}
                <a
                  href="#"
                  className="text-[#2564ebf0] hover:underline hover:text-[#195db4]"
                >
                  Privacy Policy
                </a>
              </p>
            </div>

            {/* Mobile Footer Logo */}
            <div className="md:hidden w-full flex justify-center mt-5">
              <div className="w-[120px] h-[32px] flex items-center justify-center font-semibold text-[14px]">
                <div className="text-[1.5rem] transition-all duration-500 animate-[float_3s_ease-in-out_infinite]">
                  {dynamicLogo}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Login;
