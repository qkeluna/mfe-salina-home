/* eslint-disable no-lonely-if */
/* eslint-disable no-extra-boolean-cast */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Pen, ProfileAvatar } from '@/assets/icons';
import ValidationError from '@/components/customs/FormFields/ValidationError';
import BodyText from '@/components/customs/Typography/BodyText';
import Heading from '@/components/customs/Typography/Heading';
import { Button, Input } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import { forgotPasswordService } from '@/dataServices/auth/forgotPassword';
import { updateUserDetailService } from '@/dataServices/auth/updateUserDetails';
import { useGetUserDetails } from '@/dataServices/salina';
import { useFormValidation } from '@/hooks/useFormValidation';
import { isSomeObjectTrue } from '@/lib/helpers/stringHelpers';
import { ACCOUNT_SETTINGS } from '@/lib/lang/accountSettingsLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { getNewImageUrl } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import _ from 'lodash';
import { Eye, EyeOff } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import { useMutation } from 'react-query';

const AccountSettings = () => {
  // Retrieve user data and setter from the auth store
  const { user, setUser, salinaToken } = useAuthStore();
  const formRef = useRef<any>(null);

  // State hooks for managing component state
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);
  const [isShowOldPassword, setIsShowOldPassword] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);
  const [isSameAsCurrentPassword, setIsSameAsCurrentPassword] = useState(false);
  const [hasTypedConfirmPassword, setHasTypedConfirmPassword] = useState(false);
  const [uploadedProfile, setUploadedProfile] = useState<Object | null>(null);

  // State for avatar image URL
  const [avatar, setAvatar] = useState(() => {
    if (user.profile_image) {
      const containsHttps = user.profile_image.includes('https');

      return getNewImageUrl({
        token: salinaToken.access_token || '',
        imageUrl:
          `${containsHttps ? '' : CONFIG.API_URL}${!containsHttps && !user.profile_image.startsWith('/') ? '/' : ''}${user.profile_image}` ||
          '',
      });
    }
    return '';
  });

  // Fetch user details
  const { userDetails } = useGetUserDetails();

  // Services for updating user details and changing password
  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: mutateUserDetails, isLoading: updatingDetails } =
    useMutation(updateUserDetails);

  const { changePassword } = forgotPasswordService();
  const {
    // mutateAsync: changePasswordMutation,
    isLoading: isLoadingChangePassword,
  } = useMutation(changePassword);

  // Custom hook for form validation
  const { validatePassword, passwordValidation } = useFormValidation();

  // State for form validation
  const [validate, setValidate] = useState({
    username: false,
    password: false,
    hasProfileUploaded: false,
    isPasswordMatch: false,
    isSameAsCurrentPassword: false,
  });

  // Function to reset the form
  const resetForm = () => {
    const { password, confirmPassword, oldPassword } = formRef?.current;
    password.value = '';
    confirmPassword.value = '';
    oldPassword.value = '';
    setIsShowPassword(false);
    setIsShowConfirmPassword(false);
    setIsShowOldPassword(false);
    setUploadedProfile(null);
    setHasTypedConfirmPassword(false);

    setValidate({
      username: false,
      password: false,
      hasProfileUploaded: false,
      isPasswordMatch: false,
      isSameAsCurrentPassword: false,
    });
  };

  const validateFormValues = () => {
    // setPasswordsMatch(true);

    const { password, username, confirmPassword, oldPassword } =
      formRef?.current;
    const passwordValue = password.value.trim();
    const userNameValue = username.value.trim();
    const confirmPasswordValue = confirmPassword.value.trim();
    const oldPasswordValue = oldPassword?.value?.trim();

    setValidate({
      ...validate,
      username: userNameValue !== user?.username && !!userNameValue,
      hasProfileUploaded: uploadedProfile !== null,
    });

    if (uploadedProfile !== null && !passwordValue) {
      setValidate({
        ...validate,
        hasProfileUploaded: uploadedProfile !== null,
      });
    }

    if (passwordValue) {
      // Validate password against criteria including length
      const passwordValidationResult = validatePassword(passwordValue);
      const isPasswordValid =
        passwordValidationResult.notExceeding24Chars &&
        passwordValidationResult.haveDigits &&
        passwordValidationResult.haveSpecialChar &&
        passwordValidationResult.eightCharLong &&
        passwordValidationResult.haveUppercase;

      // Check if passwords match
      const doPasswordsMatch = confirmPasswordValue === passwordValue;

      // Check if new password is same as current password
      const isSameAsCurrent =
        oldPasswordValue && passwordValue === oldPasswordValue;

      // Track if user has typed in confirm password field
      if (confirmPasswordValue.length > 0) {
        setHasTypedConfirmPassword(true);
      }

      setValidate({
        ...validate,
        username: false,
        hasProfileUploaded: false,
        password: !!passwordValue && isPasswordValid,
        isSameAsCurrentPassword: isSameAsCurrent,
      });

      setPasswordsMatch(doPasswordsMatch);
      setIsSameAsCurrentPassword(isSameAsCurrent);
    }
  };

  // * Debounce function to prevent too much rendering when form is changing
  const debounceHandler = _.debounce(validateFormValues, 0);

  const handleSubmitForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { password, confirmPassword, username, oldPassword } =
      formRef?.current;

    const passwordValue = password.value.trim();
    const confirmPasswordValue = confirmPassword.value.trim();
    const usernameValue = username.value.trim();
    const oldPasswordValue = oldPassword.value.trim();

    if (passwordValue !== confirmPasswordValue) {
      setPasswordsMatch(false);
      return;
    }

    // Check if new password is same as current password
    if (oldPasswordValue && passwordValue === oldPasswordValue) {
      setIsSameAsCurrentPassword(true);
      return;
    }

    // Validate password length and criteria
    if (passwordValue) {
      const passwordValidationResult = validatePassword(passwordValue);
      const isPasswordValid =
        passwordValidationResult.notExceeding24Chars &&
        passwordValidationResult.haveDigits &&
        passwordValidationResult.haveSpecialChar &&
        passwordValidationResult.eightCharLong &&
        passwordValidationResult.haveUppercase;

      if (!isPasswordValid) {
        return;
      }
    }

    const usernamePayload = {
      username: usernameValue,
      profile_image: uploadedProfile,
    };

    const updatePasswordPayload = {
      email: user?.email as string,
      password: passwordValue,
      old_password: oldPasswordValue,
    };

    let payload = {};

    try {
      if (
        passwordsMatch &&
        // !!passwordValue &&
        // !!confirmPasswordValue &&
        user?.user_account_type !== 'google'
      ) {
        // console.log('updatePasswordPayload', updatePasswordPayload);
        payload = { ...updatePasswordPayload, ...usernamePayload };
      }

      if (validate.username || !!uploadedProfile) {
        // console.log('usernamePayload', usernamePayload);
        payload = { ...usernamePayload, ...updatePasswordPayload };
        // await mutateUserDetails(usernamePayload);
      }

      // console.log(payload);

      await mutateUserDetails(payload);
      const response = await userDetails();

      const newUsername: any = {
        ...user,
        username: response?.username,
        profile_image: response?.profile_image,
      };
      setUser(newUsername);
      toast({
        variant: 'success',
        title: toastLang.success,
        description: 'Profile successfully updated',
      });
      resetForm();
    } catch (errorResponse) {
      console.error(errorResponse);
    }
  };

  // Function to handle avatar upload
  const handleUploadAvatar = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    const selectedFileType = e.target.files?.[0].type;

    if (!selectedFileType?.includes('image')) {
      toast({
        variant: 'destructive',
        title: 'Incorrect Image Type',
        description: 'Must be an image',
      });
      return;
    }

    if (selectedFile) {
      const imgUrl = URL.createObjectURL(selectedFile);
      setAvatar(imgUrl);
      setUploadedProfile(selectedFile);

      // console.log(selectedFile);
      // const img = new Image();
      // console.log(img);
      // img.src = imgUrl;

      setValidate({
        ...validate,
        hasProfileUploaded: true,
      });
    }
  };
  // console.log(user);
  return (
    <div className="scrollbar h-full w-full overflow-y-auto rounded-lg bg-background-main p-4 sm:p-12 md:p-16 lg:p-20">
      <div>
        <Heading level={3} className="mb-8 font-semibold">
          {ACCOUNT_SETTINGS.heading}
        </Heading>

        <div className="relative mb-[2rem] aspect-auto w-[5rem] bg-red-500/0">
          <label
            htmlFor="upload-avatar"
            className="absolute bottom-0 right-0 z-10 w-max translate-x-[20%] cursor-pointer rounded-full bg-black p-[.5rem]"
          >
            <Pen className="w-[.9rem]" />
            <input
              id="upload-avatar"
              type="file"
              name="file"
              accept="image/*"
              onChange={handleUploadAvatar}
              hidden
            />
          </label>
          <Avatar className="h-full w-full !border-0">
            <AvatarImage
              className="object-cover"
              src={avatar}
              alt="user profile picture"
            />
            <AvatarFallback>
              <ProfileAvatar className="h-full w-full" />
            </AvatarFallback>
          </Avatar>
          {/* {user?.profile_image || !!uploadedProfile ? (
            <img
              className="w-full aspect-square rounded-full object-cover"
              src={avatar}
              alt=""
            />
          ) : (
            <ProfileAvatar className="w-[5rem]" />
          )} */}
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmitForm}
          onChange={debounceHandler}
          action=""
        >
          <div className="grid w-[min(40rem,_80%)] gap-7 bg-red-500/0 text-text-paragraph">
            <div className="grid gap-4">
              {/* USERNAME */}
              <div className="flex flex-col gap-3 bg-red-500/0">
                <p className="font-semibold">{ACCOUNT_SETTINGS.username}</p>
                <Input
                  id="username-input-settings"
                  className="truncate bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
                  name="username"
                  type="text"
                  placeholder="Username"
                  defaultValue={user?.username}
                  maxLength={20}
                />
              </div>

              {/* EMAIL */}
              <div className="flex flex-col gap-3 bg-red-500/0">
                <p className="font-semibold">{ACCOUNT_SETTINGS.email}</p>
                <Input
                  id="email-input-settings"
                  className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
                  disabled
                  name="email"
                  value={user?.email}
                  type="email"
                  placeholder={ACCOUNT_SETTINGS.placeHolders.email}
                />
              </div>
            </div>

            <div className="grid gap-4">
              {/* CURRENT PASSWORD INPUT */}
              <div className="flex flex-col gap-3">
                <p className="font-semibold">
                  {ACCOUNT_SETTINGS.oldPassword || 'Current Password'}
                </p>
                <div className="relative w-full">
                  <Input
                    id="old-password-input-settings"
                    disabled={user?.user_account_type === 'google'}
                    name="oldPassword"
                    type={isShowOldPassword ? 'text' : 'password'}
                    placeholder="Current Password"
                    className="bg-message-bar-main pr-9 text-sm focus:shadow-inputFieldFocused"
                  />
                  <div
                    onClick={() => setIsShowOldPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    {isShowOldPassword ? (
                      <Eye className="w-5 cursor-pointer" />
                    ) : (
                      <EyeOff className="w-5 cursor-pointer" />
                    )}
                  </div>
                </div>
              </div>
              {/* PASSWORD */}
              <div className="flex flex-col gap-3">
                <p className="font-semibold">{ACCOUNT_SETTINGS.password}</p>
                <div className="relative w-full">
                  <Input
                    id="old-pass-input-settings"
                    disabled={user?.user_account_type === 'google'}
                    name="password"
                    type={isShowPassword ? 'text' : 'password'}
                    placeholder={ACCOUNT_SETTINGS.placeHolders.password}
                    className="bg-message-bar-main pr-9 text-sm focus:shadow-inputFieldFocused"
                  />
                  <div
                    onClick={() => setIsShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    {isShowPassword ? (
                      <Eye className="w-5 cursor-pointer" />
                    ) : (
                      <EyeOff className="w-5 cursor-pointer" />
                    )}
                  </div>
                </div>
                <div>
                  <ValidationError
                    errorText={errorLang.password(passwordValidation)}
                    value={formRef?.current?.password?.value}
                    validate={validate}
                    inputName="password"
                    parentClassName="grid !mb-0 gap-1 !text-red-500"
                  />
                  {!!formRef?.current?.password?.value?.length &&
                    isSameAsCurrentPassword && (
                      <BodyText
                        level={5}
                        className="!mb-0 whitespace-pre-line p-1 text-xs font-semibold leading-normal !text-red-500"
                      >
                        Password must be different from the Current Password
                      </BodyText>
                    )}
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="flex flex-col gap-3">
                <p className="font-semibold">{ACCOUNT_SETTINGS.newPassword}</p>
                <div className="relative w-full">
                  <Input
                    id="confirm-pass-input-settings"
                    disabled={user?.user_account_type === 'google'}
                    name="confirmPassword"
                    type={isShowConfirmPassword ? 'text' : 'password'}
                    placeholder={ACCOUNT_SETTINGS.placeHolders.confirmPassword}
                    className="bg-message-bar-main pr-9 text-sm focus:shadow-inputFieldFocused"
                  />
                  <div
                    onClick={() => setIsShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    {isShowConfirmPassword ? (
                      <Eye className="w-5 cursor-pointer" />
                    ) : (
                      <EyeOff className="w-5 cursor-pointer" />
                    )}
                  </div>
                </div>
                {!!formRef?.current?.confirmPassword?.value?.length &&
                  !passwordsMatch &&
                  hasTypedConfirmPassword && (
                    <BodyText
                      level={5}
                      className="!mb-0 whitespace-pre-line p-1 text-xs font-semibold leading-normal !text-red-500"
                    >
                      {errorLang.dontMatch}
                    </BodyText>
                  )}
              </div>
            </div>

            <Button
              id="save-button-settings"
              loading={updatingDetails || isLoadingChangePassword}
              disabled={
                !isSomeObjectTrue(validate) ||
                updatingDetails ||
                isLoadingChangePassword ||
                isSameAsCurrentPassword ||
                !passwordsMatch
              }
              className="justify-self-start bg-icon-main text-text-inverted disabled:bg-disabled-main disabled:text-white"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccountSettings;
