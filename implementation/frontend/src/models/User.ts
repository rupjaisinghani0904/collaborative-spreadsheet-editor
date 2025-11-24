export type UserProfileToken = {
  username: string;
  token: string;
};

export type UserProfile = {
  username: string;
};

export type UserSelection = {
  user: UserProfile;
  row: number;
  col: number;
  color: string;
  sheetId: string;
};
