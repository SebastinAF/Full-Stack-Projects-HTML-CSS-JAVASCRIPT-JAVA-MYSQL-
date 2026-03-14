package passwordgenerator.service;

import passwordgenerator.database.DBConnection;
import passwordgenerator.model.Password;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Timestamp;
import java.util.Random;

public class PasswordService {

    public static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*";

    public String generatePassword(int length) {

        Random random = new Random();
        StringBuilder password = new StringBuilder();

        for (int i = 0; i < length; i++) {
            int index = random.nextInt(CHARACTERS.length());
            password.append(CHARACTERS.charAt(index));
        }

        return password.toString();
    }

    public boolean isPasswordExits(String passwordValue) {

        try {

            Connection connection = DBConnection.getConnection();

            String query = "SELECT * FROM passwords WHERE password_value = ?";

            PreparedStatement statement = connection.prepareStatement(query);

            statement.setString(1, passwordValue);

            ResultSet resultSet = statement.executeQuery();

            return resultSet.next();

        } catch (Exception e) {
            e.printStackTrace();
        }

        return false;
    }

    public Password savePassword(String passwordValue) {

        try {

            Connection connection = DBConnection.getConnection();

            String query = "INSERT INTO passwords(password_value) VALUES(?)";

            PreparedStatement statement = connection.prepareStatement(query, PreparedStatement.RETURN_GENERATED_KEYS);

            statement.setString(1, passwordValue);
            statement.executeQuery();

            ResultSet keys = statement.getGeneratedKeys();

            if (keys.next()) {
                int id = keys.getInt(1);

                Timestamp timestamp = new Timestamp(System.currentTimeMillis());

                return new Password(id, passwordValue, timestamp);
            }

        } catch (Exception e) {

            e.printStackTrace();
        }

        return null;
    }
}
