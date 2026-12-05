export interface OpenId {
    access_token: string;
    matrix_server_name: string;
    expires_in: number;
    token_type: 'Bearer';
    /** Present in newer Element clients; used for client-server OpenID userinfo */
    matrix_user_id?: string;
}