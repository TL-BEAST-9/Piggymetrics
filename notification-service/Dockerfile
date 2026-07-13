FROM eclipse-temurin:17-jre-alpine
COPY target/notification-service-1.0.0.jar app.jar
EXPOSE 8083
ENTRYPOINT ["java","-jar","/app.jar"]
