import { EnumInfo } from '@shared/types/enum-info.type';

export enum BankAccountType {
  Wallet,
  CheckingAccount,
  SavingsAccount,
  DigitalAccount,
}

export const BankAccountTypeInfo: EnumInfo<BankAccountType> = {
  [BankAccountType.Wallet]: {
    label: 'Carteira',
    icon: 'heroBanknotes',
    emoji: 'money',
  },
  [BankAccountType.CheckingAccount]: {
    label: 'Conta corrente',
    icon: 'heroBuildingLibrary',
    emoji: 'bank',
  },
  [BankAccountType.SavingsAccount]: {
    label: 'Conta poupança',
    icon: 'heroBanknotes',
    emoji: 'pig',
  },
  [BankAccountType.DigitalAccount]: {
    label: 'Conta digital',
    icon: 'heroDevicePhoneMobile',
    emoji: 'phone',
  },
};
