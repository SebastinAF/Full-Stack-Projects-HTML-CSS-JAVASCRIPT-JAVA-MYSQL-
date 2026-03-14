package passwordgenerator.model;

import java.sql.Timestamp;

public class Password {

    private int id;
    private String passwordValue;
    private Timestamp createdAt;

    public Password() {
    }

    public Password(int id, String passwordValue, Timestamp createdAt) {
        this.id = id;
        this.passwordValue = passwordValue;
        this.createdAt = createdAt;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getPasswordValue() {
        return passwordValue;
    }

    public void setPasswordValue(String passwordValue) {
        this.passwordValue = passwordValue;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
    }
}
